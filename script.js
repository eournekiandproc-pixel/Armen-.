  // State variables
        let currentGender = 'male';
        let currentUnit = 'cm';
        let distributionChart = null;

        // Dataset reference statistics (Mean and Standard Deviation in cm)
        const referenceData = {
            global: {
                male: { mean: 171.0, sd: 7.5 },
                female: { mean: 159.0, sd: 7.0 }
            },
            usa: {
                male: { mean: 175.3, sd: 7.6 },
                female: { mean: 161.8, sd: 7.2 }
            },
            europe: {
                male: { mean: 179.0, sd: 7.8 },
                female: { mean: 166.0, sd: 7.3 }
            },
            asia: {
                male: { mean: 169.0, sd: 7.1 },
                female: { mean: 156.5, sd: 6.8 }
            },
            latin: {
                male: { mean: 170.5, sd: 7.4 },
                female: { mean: 158.0, sd: 7.0 }
            }
        };

        // DOM Elements
        const form = document.getElementById('heightForm');
        const genderBtns = document.querySelectorAll('.gender-btn');
        const unitCmBtn = document.getElementById('unitCmBtn');
        const unitImperialBtn = document.getElementById('unitImperialBtn');
        const metricContainer = document.getElementById('metricContainer');
        const imperialContainer = document.getElementById('imperialContainer');
        const ageInput = document.getElementById('ageInput');
        const ageValDisplay = document.getElementById('ageValDisplay');
        const heightCmInput = document.getElementById('heightCm');
        const heightFeetInput = document.getElementById('heightFeet');
        const heightInchesInput = document.getElementById('heightInches');
        const regionSelect = document.getElementById('regionSelect');

        // Results elements
        const percentileTitle = document.getElementById('percentileTitle');
        const comparisonSubtext = document.getElementById('comparisonSubtext');
        const percentileBigNumber = document.getElementById('percentileBigNumber');
        const gaugeBarFill = document.getElementById('gaugeBarFill');
        const statMean = document.getElementById('statMean');
        const statDiff = document.getElementById('statDiff');
        const statZScore = document.getElementById('statZScore');
        const advantagesList = document.getElementById('advantagesList');
        const disadvantagesList = document.getElementById('disadvantagesList');

        // Event Listeners for Gender
        genderBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                genderBtns.forEach(b => {
                    b.classList.remove('bg-brand-600/30', 'border-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
                    b.classList.add('bg-slate-800/40', 'border-slate-700', 'text-slate-400');
                });
                btn.classList.remove('bg-slate-800/40', 'border-slate-700', 'text-slate-400');
                btn.classList.add('bg-brand-600/30', 'border-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
                currentGender = btn.getAttribute('data-gender');
                calculateAndRender();
            });
        });

        // Unit Toggles
        unitCmBtn.addEventListener('click', () => {
            currentUnit = 'cm';
            unitCmBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all bg-brand-600 text-white shadow';
            unitImperialBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white';
            metricContainer.classList.remove('hidden');
            imperialContainer.classList.add('hidden');
            calculateAndRender();
        });

        unitImperialBtn.addEventListener('click', () => {
            currentUnit = 'imperial';
            unitImperialBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all bg-brand-600 text-white shadow';
            unitCmBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white';
            imperialContainer.classList.remove('hidden');
            metricContainer.classList.add('hidden');
            calculateAndRender();
        });

        ageInput.addEventListener('input', (e) => {
            ageValDisplay.textContent = e.target.value + ' yrs';
            calculateAndRender();
        });

        regionSelect.addEventListener('change', calculateAndRender);
        heightCmInput.addEventListener('input', calculateAndRender);
        heightFeetInput.addEventListener('input', calculateAndRender);
        heightInchesInput.addEventListener('input', calculateAndRender);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            calculateAndRender();
        });

        // Quick Preset Setter
        window.setPreset = function(gender, cm) {
            currentGender = gender;
            genderBtns.forEach(b => {
                if(b.getAttribute('data-gender') === gender) {
                    b.classList.remove('bg-slate-800/40', 'border-slate-700', 'text-slate-400');
                    b.classList.add('bg-brand-600/30', 'border-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
                } else {
                    b.classList.remove('bg-brand-600/30', 'border-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
                    b.classList.add('bg-slate-800/40', 'border-slate-700', 'text-slate-400');
                }
            });
            currentUnit = 'cm';
            unitCmBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all bg-brand-600 text-white shadow';
            unitImperialBtn.className = 'py-2 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white';
            metricContainer.classList.remove('hidden');
            imperialContainer.classList.add('hidden');
            heightCmInput.value = cm;
            calculateAndRender();
        };

        // Helper: Error function for Normal CDF calculation
        function erf(x) {
            // Abramowitz and Stegun approximation
            const sign = (x >= 0) ? 1 : -1;
            x = Math.abs(x);
            const a1 = 0.254829592;
            const a2 = -0.284496736;
            const a3 = 1.421413741;
            const a4 = -1.453152027;
            const a5 = 1.061405429;
            const p = 0.3275911;
            const t = 1.0 / (1.0 + p * x);
            const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
            return sign * y;
        }

        function normalCDF(mean, sd, height) {
            return 0.5 * (1 + erf((height - mean) / (sd * Math.sqrt(2))));
        }

        // Main Calculation and UI Update Function
        function calculateAndRender() {
            // Get height in cm
            let heightCm = 170;
            if (currentUnit === 'cm') {
                heightCm = parseFloat(heightCmInput.value) || 170;
            } else {
                const ft = parseFloat(heightFeetInput.value) || 0;
                const inch = parseFloat(heightInchesInput.value) || 0;
                heightCm = (ft * 30.48) + (inch * 2.54);
            }

            const region = regionSelect.value;
            const stats = referenceData[region][currentGender];
            const mean = stats.mean;
            const sd = stats.sd;

            // Z-score and Percentile Calculation
            const zScore = (heightCm - mean) / sd;
            const cdf = normalCDF(mean, sd, heightCm);
            let percentile = cdf * 100;
            if (percentile > 99.9) percentile = 99.9;
            if (percentile < 0.1) percentile = 0.1;

            // Update DOM Numbers
            percentileBigNumber.textContent = percentile.toFixed(1);
            percentileTitle.textContent = percentile >= 50 ? `Top ${(100 - percentile).toFixed(1)}% of Population` : `Bottom ${(percentile).toFixed(1)}% of Population`;
            comparisonSubtext.textContent = `You are taller than roughly ${percentile.toFixed(1)}% of individuals in the selected demographic.`;
            gaugeBarFill.style.width = `${percentile}%`;

            statMean.textContent = mean.toFixed(1) + ' cm';
            const diff = heightCm - mean;
            statDiff.textContent = (diff >= 0 ? '+' : '') + diff.toFixed(1) + ' cm';
            statDiff.className = `text-lg font-bold ${diff >= 0 ? 'text-emerald-400' : 'text-amber-400'}`;
            statZScore.textContent = (zScore >= 0 ? '+' : '') + zScore.toFixed(2) + ' SD';

            // Generate Advantages & Disadvantages based on percentile
            generateProsAndCons(percentile, heightCm, currentGender);

            // Update Chart
            updateChart(mean, sd, heightCm);
        }

        // Generate Pros & Cons dynamically
        function generateProsAndCons(percentile, height, gender) {
            let pros = [];
            let cons = [];

            if (percentile >= 80) {
                pros = [
                    "<strong>Social & Professional Presence:</strong> Taller individuals statistically hold advantages in perceived leadership presence and authority.",
                    "<strong>Athletic Edge:</strong> Outstanding leverage for sports requiring reach, such as basketball, volleyball, rowing, and swimming.",
                    "<strong>Crowd Navigation:</strong> Unobstructed line of sight in crowded settings and concert venues."
                ];
                cons = [
                    "<strong>Ergonomic Mismatches:</strong> Standard furniture, car legroom, and kitchen counters are frequently designed below optimal ergonomic heights, leading to slouching or back strain.",
                    "<strong>Clothing Availability:</strong> Finding well-fitting trousers, long-sleeve shirts, and footwear in specialized extended sizes can be challenging.",
                    "<strong>Caloric & Metabolic Demands:</strong> Larger body frame requires higher daily baseline caloric intake and energy expenditure."
                ];
            } else if (percentile <= 20) {
                pros = [
                    "<strong>Spatial Comfort:</strong> Superior comfort in compact spaces, commercial airline seats, sports cars, and small bunk beds.",
                    "<strong>Longevity Correlation:</strong> Epidemiological studies frequently observe inverse correlations between shorter stature and certain metabolic or longevity markers.",
                    "<strong>Agility & Balance:</strong> Lower center of gravity can enhance balance, stability, and gymnastics/calisthenics performance."
                ];
                cons = [
                    "<strong>High-Shelf Access:</strong> Daily necessity of step stools or assistance to reach upper kitchen cabinets and overhead storage.",
                    "<strong>Crowd Visibility:</strong> Difficulty seeing over crowds at public events or sporting venues without elevated positioning.",
                    "<strong>Automotive & Equipment Adjustments:</strong> Frequently requires repositioning vehicle seats forward and steering wheel extensions for safe pedal access."
                ];
            } else {
                pros = [
                    "<strong>Universal Ergonomics:</strong> Perfectly matched to mass-manufactured automotive seating, clothing lines, and home infrastructure.",
                    "<strong>Balanced Biomechanics:</strong> Optimal equilibrium between cardiovascular efficiency, muscular leverage, and joint stress.",
                    "<strong>Everyday Convenience:</strong> Standard sizing in retail, public transport, and hospitality fits effortlessly."
                ];
                cons = [
                    "<strong>Unremarkable Standing Profile:</strong> Neither standout height advantages in sports selection nor specialized reach benefits.",
                    "<strong>Standardized Averages:</strong> Less distinct physical prominence in crowded or competitive professional environments."
                ];
            }

            // Render lists
            advantagesList.innerHTML = pros.map(item => `
                <li class="flex items-start space-x-2.5">
                    <i class="fa-solid fa-check text-emerald-400 mt-1 flex-shrink-0"></i>
                    <span>${item}</span>
                </li>
            `).join('');

            disadvantagesList.innerHTML = cons.map(item => `
                <li class="flex items-start space-x-2.5">
                    <i class="fa-solid fa-triangle-exclamation text-amber-400 mt-1 flex-shrink-0"></i>
                    <span>${item}</span>
                </li>
            `).join('');
        }

        // Initialize / Update Chart.js Normal Distribution Curve
        function updateChart(mean, sd, userHeight) {
            const ctx = document.getElementById('heightDistributionChart').getContext('2d');
            
            // Generate normal distribution curve points
            const labels = [];
            const dataPoints = [];
            const pointBackgroundColors = [];
            const pointBorderColors = [];
            const pointRadii = [];

            const minVal = mean - (3.5 * sd);
            const maxVal = mean + (3.5 * sd);
            const step = (maxVal - minVal) / 30;

            for (let x = minVal; x <= maxVal; x += step) {
                labels.value = x.toFixed(1);
                labels.push(x.toFixed(1) + ' cm');
                
                // Normal probability density function
                const exponent = -Math.pow(x - mean, 2) / (2 * Math.pow(sd, 2));
                const y = (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
                dataPoints.push(y);

                // Highlight user height point
                if (Math.abs(x - userHeight) < (step / 2)) {
                    pointBackgroundColors.push('#6366f1');
                    pointBorderColors.push('#ffffff');
                    pointRadii.push(6);
                } else {
                    pointBackgroundColors.push('transparent');
                    pointBorderColors.push('transparent');
                    pointRadii.push(0);
                }
            }

            if (distributionChart) {
                distributionChart.destroy();
            }

            distributionChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Population Density',
                        data: dataPoints,
                        borderColor: '#818cf8',
                        backgroundColor: 'rgba(99, 102, 241, 0.15)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointBackgroundColor: pointBackgroundColors,
                        pointBorderColor: pointBorderColors,
                        pointRadius: pointRadii,
                        pointHoverRadius: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                title: (tooltipItems) => `Height: ${tooltipItems[0].label}`,
                                label: () => `Distribution Density Model`
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: { color: 'rgba(255, 255, 255, 0.05)' },
                            ticks: { color: '#94a3b8', font: { size: 10 }, maxTicksLimit: 7 }
                        },
                        y: {
                            display: false,
                            grid: { display: false }
                        }
                    }
                }
            });
        }

        // Run initial calculation on page load
        window.onload = function() {
            calculateAndRender();
        };