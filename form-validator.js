// form-validator.js

class RiskAnalysisValidator {
    constructor() {
        this.errorMessages = {
            required: "This field is required",
            number: "Must be a valid number",
            positive: "Must be a positive number",
            negative: "Must be a negative number",
            nonZero: "Value cannot be zero",
            range: (min, max) => `Must be between ${min} and ${max}`,
            probability: "Probability must be between 0 and 100",
            monthsRange: "Months must be between 1 and 120",
            batnaWatna: "BATNA must be greater than WATNA",
            expectedValues: "Expected gain must be greater than expected loss",
            contingencyRange: "Contingency percentage must be between 0 and 100",
            legalFeesRequired: "Either standard legal costs or contingency fee percentage is required",
            fixedFeesPositive: "Fixed fees must be a positive number",
            contingencyPositive: "Contingency percentage must be a positive number"
        };
    }

    validateForm(formData) {
        const errors = {};
        
        // Required Fields Validation (excluding legal costs fields)
        const requiredFields = [
            'batna',
            'watna',
            'expectedGain',
            'expectedLoss',
            'timeInTrial',
            'probabilityCategory'
        ];

        requiredFields.forEach(field => {
            // Allow zero values for BATNA, WATNA, expectedGain, and expectedLoss
            const isMonetaryField = ['batna', 'watna', 'expectedGain', 'expectedLoss'].includes(field);
            if ((!formData[field] && formData[field] !== 0) || 
                (isMonetaryField && formData[field] === '')) {
                errors[field] = this.errorMessages.required;
            }
        });

        // Validate legal costs (either standard or contingency must be provided)
        const hasStandardCosts = this.isValidNumber(formData.legalCosts);
        const hasContingencyFee = this.isValidNumber(formData.contingencyPercentage);

        if (!hasStandardCosts && !hasContingencyFee) {
            errors.legalCosts = this.errorMessages.legalFeesRequired;
            errors.contingencyPercentage = this.errorMessages.legalFeesRequired;
        }

        // If both standard and contingency are provided, ignore contingency
        if (hasStandardCosts && hasContingencyFee) {
            console.warn('Both standard costs and contingency provided - using standard costs');
        }

        // If required fields are missing, return early
        if (Object.keys(errors).length > 0) {
            return {
                isValid: false,
                errors: errors,
                errorSummary: "Please fill in all required fields."
            };
        }

        // Validate individual fields
        const timeErrors = this.validateTimeInTrial(formData.timeInTrial);
        const legalCostsErrors = this.validateLegalCosts(formData.legalCosts);
        const contingencyErrors = this.validateContingencyFee(formData.contingencyPercentage);
        const fixedFeesErrors = this.validateFixedFees(formData.fixedFees);

        if (timeErrors) errors.timeInTrial = timeErrors;
        if (legalCostsErrors) errors.legalCosts = legalCostsErrors;
        if (contingencyErrors) errors.contingencyPercentage = contingencyErrors;
        if (fixedFeesErrors) errors.fixedFees = fixedFeesErrors;

        // Cross-validate BATNA/WATNA
        const batna = parseFloat(formData.batna);
        const watna = parseFloat(formData.watna);
        if (!isNaN(batna) && !isNaN(watna) && batna <= watna) {
            errors.batna = this.errorMessages.batnaWatna;
            errors.watna = this.errorMessages.batnaWatna;
        }

        // Cross-validate Expected Gain/Loss
        const expectedGain = parseFloat(formData.expectedGain);
        const expectedLoss = parseFloat(formData.expectedLoss);
        if (!isNaN(expectedGain) && !isNaN(expectedLoss) && expectedGain <= expectedLoss) {
            errors.expectedGain = this.errorMessages.expectedValues;
            errors.expectedLoss = this.errorMessages.expectedValues;
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors: errors,
            errorSummary: this.generateErrorSummary(errors)
        };
    }

    validateLegalCosts(value) {
        if (!value) return null; // Optional if contingency fee is provided
        if (!this.isValidNumber(value)) return this.errorMessages.number;
        if (parseFloat(value) < 0) return this.errorMessages.positive;
        return null;
    }

    validateContingencyFee(value) {
        if (!value) return null; // Optional if standard legal costs are provided
        if (!this.isValidNumber(value)) return this.errorMessages.number;
        const percentage = parseFloat(value);
        if (percentage < 0) return this.errorMessages.contingencyPositive;
        if (percentage > 100) return this.errorMessages.contingencyRange;
        return null;
    }

    validateFixedFees(value) {
        if (!value) return null; // Optional
        if (!this.isValidNumber(value)) return this.errorMessages.number;
        if (parseFloat(value) < 0) return this.errorMessages.fixedFeesPositive;
        return null;
    }

    validateTimeInTrial(value) {
        if (!this.isValidNumber(value)) return this.errorMessages.number;
        const months = parseFloat(value);
        if (months < 1 || months > 120) return this.errorMessages.monthsRange;
        return null;
    }

    validateFactor(value) {
        if (!['a', 'b', 'c'].includes(value)) {
            return "Invalid selection";
        }
        return null;
    }

    isValidNumber(value) {
        if (value === '' || value === null) return false;
        const num = parseFloat(value);
        return !isNaN(num) && isFinite(num);
    }

    generateErrorSummary(errors) {
        if (Object.keys(errors).length === 0) return '';

        const summaries = [];
        if (errors.batna || errors.watna) {
            summaries.push("Please check BATNA/WATNA values");
        }
        if (errors.expectedGain || errors.expectedLoss) {
            summaries.push("Please check Expected Gain/Loss values");
        }
        if (errors.legalCosts || errors.contingencyPercentage || errors.fixedFees) {
            summaries.push("Please check legal fees information");
        }
        if (errors.timeInTrial) {
            summaries.push("Please check Time in Trial");
        }

        return summaries.join('. ') + '.';
    }
}

// Make it globally available
window.RiskAnalysisValidator = RiskAnalysisValidator;