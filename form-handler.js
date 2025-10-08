// form-handler.js

class FormHandler {
    constructor() {
        this.validator = new RiskAnalysisValidator();
        this.display = new ResultsDisplay('results');
        this.form = document.getElementById('riskAnalysisForm');
        
        this.setupEventListeners();
    }

    async handleSubmit(event) {
        if (event) {
            event.preventDefault();
        }

        try {
            // Get form data and validate
            const formData = this.getFormData();
            const settings = this.getSettings();
            
            const validation = this.validator.validateForm(formData);
            if (!validation.isValid) {
                alert(validation.message);
                return;
            }

            // Calculate results
            const calculator = new RiskAnalysisCalculator(formData, settings);
            const results = calculator.calculateResults();
            console.log('Calculated results:', results);

            // Get or create results container
            const resultsDiv = document.getElementById('results');
            if (!resultsDiv) {
                console.error('Results div not found');
                return;
            }

            // Clear previous results
            resultsDiv.innerHTML = '';

            // Create visualization container first
            const vizContainer = document.createElement('div');
            vizContainer.id = 'visualization-container';
            vizContainer.style.cssText = `
                width: 90%;
                height: 740px;
                margin-bottom: 2rem;
                background-color: white;
                border-radius: 8px;
                padding: 1rem;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            `;
            resultsDiv.appendChild(vizContainer);

            // Create container for text results
            const textResultsDiv = document.createElement('div');
            textResultsDiv.id = 'text-results';
            resultsDiv.appendChild(textResultsDiv);

            // Display text results
            this.display.displayResults(results);

            // Create visualization
            console.log('Creating visualization...');
            console.log('Container exists:', !!document.getElementById('visualization-container'));
            
            if (typeof createVisualization === 'function') {
                createVisualization(results);
            } else {
                console.error('Visualization function not found');
            }

            // Scroll to results
            resultsDiv.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('Error in form submission:', error);
            alert('An error occurred while processing your submission.');
        }
    }

    setupEventListeners() {
        if (!this.form) {
            console.error('Form element not found');
            return;
        }

        // Handle form submission
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Handle advanced settings toggle
        const advancedToggle = document.getElementById('advancedToggle');
        const advancedContent = document.getElementById('advancedContent');
        if (advancedToggle && advancedContent) {
            advancedToggle.addEventListener('click', () => {
                advancedContent.classList.toggle('visible');
                advancedToggle.querySelector('.toggle-icon').textContent = 
                    advancedContent.classList.contains('visible') ? '▼' : '▲';
            });
        }

        // Handle reset defaults button
        const resetButton = document.querySelector('.settings-actions button');
        if (resetButton) {
            resetButton.addEventListener('click', this.resetToDefaults.bind(this));
        }

        // Add input validation handlers
        this.setupInputValidation();
    }

    setupInputValidation() {
        const inputs = this.form.querySelectorAll('input[required], select[required]');
        inputs.forEach(input => {
            // Handle invalid input
            input.addEventListener('invalid', (e) => {
                e.preventDefault();
                this.showInputError(input);
            });

            // Clear error on input
            input.addEventListener('input', () => {
                this.clearInputError(input);
            });
        });
    }

    showInputError(input) {
        input.classList.add('field-error');
        
        // Create or update error message
        let errorMessage = input.nextElementSibling;
        if (!errorMessage || !errorMessage.classList.contains('error-message')) {
            errorMessage = document.createElement('div');
            errorMessage.className = 'error-message';
            input.parentNode.insertBefore(errorMessage, input.nextSibling);
        }
        errorMessage.textContent = input.validationMessage || 'This field is required';
        
        // Add shake animation
        input.classList.add('error-animate');
        setTimeout(() => input.classList.remove('error-animate'), 400);
    }

    clearInputError(input) {
        input.classList.remove('field-error');
        const errorMessage = input.nextElementSibling;
        if (errorMessage && errorMessage.classList.contains('error-message')) {
            errorMessage.remove();
        }
    }

    resetToDefaults() {
        // Default values for advanced settings
        const defaults = {
            maxProbability: 95,
            minProbability: 5,
            probA: 90,
            probB: 70,
            probC: 50,
            probD: 30,
            probE: 10,
            strongImpact: 10,
            weakImpact: -10,
            settlementOffer: 80,
            discountRate: 5
        };

        // Set each input to its default value
        Object.entries(defaults).forEach(([id, value]) => {
            const input = document.getElementById(id);
            if (input) {
                input.value = value;
            }
        });
    }

    getFormData() {
        try {
            // Get data from form inputs if available, otherwise from URL params
            const formData = new FormData(this.form);
            const urlParams = new URLSearchParams(window.location.search);
            
            // Debug: Log raw form values
            console.log('Raw form values:');
            for (let [key, value] of formData.entries()) {
                console.log(`${key}: ${value}`);
            }

            const data = {
                batna: parseFloat(formData.get('batna') || urlParams.get('batna')) || 0,
                batnaNote: formData.get('batnaNote') || urlParams.get('batnaNote') || '',
                watna: parseFloat(formData.get('watna') || urlParams.get('watna')) || 0,
                watnaNote: formData.get('watnaNote') || urlParams.get('watnaNote') || '',
                expectedGain: parseFloat(formData.get('expectedGain') || urlParams.get('expectedGain')) || 0,
                expectedLoss: parseFloat(formData.get('expectedLoss') || urlParams.get('expectedLoss')) || 0,
                legalCosts: parseFloat(formData.get('legalCosts') || urlParams.get('legalCosts')) || 0,
                timeInTrial: parseFloat(formData.get('timeInTrial') || urlParams.get('timeInTrial')) || 0,
                probabilityCategory: formData.get('probabilityCategory') || urlParams.get('probabilityCategory') || 'C',
                docEvidence: formData.get('docEvidence') || urlParams.get('docEvidence') || 'N/A',
                witness: formData.get('witness') || urlParams.get('witness') || 'N/A',
                legalPrecedents: formData.get('legalPrecedents') || urlParams.get('legalPrecedents') || 'N/A',
                expertOpinions: formData.get('expertOpinions') || urlParams.get('expertOpinions') || 'N/A',
                oppositionCase: formData.get('oppositionCase') || urlParams.get('oppositionCase') || 'N/A',
                contingencyPercentage: parseFloat(formData.get('contingencyPercentage') || urlParams.get('contingencyPercentage')) || 0,
                fixedFees: parseFloat(formData.get('fixedFees') || urlParams.get('fixedFees')) || 0
            };

            // Debug: Log processed form data object
            console.log('Processed form data:', data);
            
            return data;
        } catch (error) {
            console.error('Error getting form data:', error);
            throw new Error('Failed to get form data');
        }
    }

    getSettings() {
        try {
            // Get settings from form inputs if available, otherwise from URL params
            const formData = new FormData(this.form);
            const urlParams = new URLSearchParams(window.location.search);

            const getValue = (name) => {
                const formValue = formData.get(name);
                const urlValue = urlParams.get(name);
                return parseFloat(formValue || urlValue || 0);
            };

            const settings = {
                maxProbability: getValue('maxProbability') / 100 || 0.95,
                minProbability: getValue('minProbability') / 100 || 0.05,
                discountRate: getValue('discountRate') / 100 || 0.05,
                settlementOfferPercentage: getValue('settlementOffer') / 100 || 0.80,
                probabilityScale: {
                    A: getValue('probA') / 100 || 0.90,
                    B: getValue('probB') / 100 || 0.70,
                    C: getValue('probC') / 100 || 0.50,
                    D: getValue('probD') / 100 || 0.30,
                    E: getValue('probE') / 100 || 0.10
                },
                factorImpacts: {
                    strong: getValue('strongImpact') / 100 || 0.10,
                    weak: getValue('weakImpact') / 100 || -0.10
                }
            };

            console.log('Settings collected:', settings);
            return settings;
        } catch (error) {
            console.error('Error getting settings:', error);
            throw new Error('Failed to get settings');
        }
    }

    // Utility method to check if a string is a valid number
    isValidNumber(value) {
        if (value === '' || value === null) return false;
        const num = parseFloat(value);
        return !isNaN(num) && isFinite(num);
    }

    // Utility method to format currency
    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }
}

// Initialize form handler when document is ready
$(document).ready(() => {
    window.formHandler = new FormHandler();
});

// Make it globally available if needed
window.FormHandler = FormHandler;