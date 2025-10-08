class RiskAnalysisCalculator {
    constructor(formData, settings) {
        // Debug: Log incoming raw form data
        console.log('Raw form data received in calculator:', formData);

        // Store original values for display
        this.originalBatna = Number(formData.batna);
        this.originalWatna = Number(formData.watna);
        this.originalExpectedGain = Number(formData.expectedGain);
        this.originalExpectedLoss = Number(formData.expectedLoss);

        // Add user notes storage
        this.batnaNote = formData.batnaNote || '';
        this.watnaNote = formData.watnaNote || '';

        // Input values from form - handle zero values by using 1 for calculations
        this.batna = this.originalBatna === 0 ? 1 : this.originalBatna;
        this.watna = this.originalWatna === 0 ? 1 : this.originalWatna;
        this.expectedGain = this.originalExpectedGain === 0 ? 1 : this.originalExpectedGain;
        this.expectedLoss = this.originalExpectedLoss === 0 ? 1 : this.originalExpectedLoss;
        this.months = Number(formData.timeInTrial) || 0;

        // Legal costs handling
        this.standardLegalCosts = Number(formData.legalCosts) || 0;
        this.contingencyPercentage = Number(formData.contingencyPercentage) || 0;
        this.fixedFees = Number(formData.fixedFees) || 0;
        this.useContingency = Boolean(formData.contingencyPercentage);

        // Debug: Log factor values before normalization
        console.log('Factor values before normalization:', {
            docEvidence: formData.docEvidence,
            witness: formData.witness,
            legalPrecedents: formData.legalPrecedents,
            expertOpinions: formData.expertOpinions,
            oppositionCase: formData.oppositionCase
        });

        // Probability settings - normalize case
        this.probabilityCategory = (formData.probabilityCategory || '').toUpperCase();
        this.factorDocEvidence = (formData.docEvidence || '').toUpperCase();
        this.factorWitness = (formData.witness || '').toUpperCase();
        this.factorLegalPrecedents = (formData.legalPrecedents || '').toUpperCase();
        this.factorExpertOpinions = (formData.expertOpinions || '').toUpperCase();
        this.factorOppositionCase = (formData.oppositionCase || '').toUpperCase();

        // Debug: Log factor values after normalization
        console.log('Factor values after normalization:', {
            docEvidence: this.factorDocEvidence,
            witness: this.factorWitness,
            legalPrecedents: this.factorLegalPrecedents,
            expertOpinions: this.factorExpertOpinions,
            oppositionCase: this.factorOppositionCase
        });

        // System settings
        this.settings = settings || {
            maxProbability: 0.95,
            minProbability: 0.05,
            discountRate: 0.05,
            settlementOfferPercentage: 0.80,
            probabilityScale: {
                A: 0.90,
                B: 0.70,
                C: 0.50,
                D: 0.30,
                E: 0.10
            },
            factorImpacts: {
                strong: 0.10,
                weak: -0.10
            }
        };
    }

    calculateLegalCosts(isWinScenario, expectedAmount = 0) {
        if (this.useContingency) {
            if (isWinScenario) {
                return (expectedAmount * (this.contingencyPercentage / 100)) + this.fixedFees;
            } else {
                return this.fixedFees;
            }
        }
        return this.standardLegalCosts;
    }

    calculatePresentValue(amount) {
        const years = this.months / 12;
        return amount / Math.pow(1 + this.settings.discountRate, years);
    }

    getFactorImpact(value, factor) {
        console.log(`getFactorImpact called with:`, {value, factor});
        
        if (!value || value.trim() === '') {
            console.log('No value provided - treating as N/A');
            return 0;
        }

        const normalizedValue = value.trim().toUpperCase();
        console.log(`Normalized value: "${normalizedValue}" for factor: "${factor}"`);

        if (normalizedValue === 'N/A' || normalizedValue === 'NA') {
            console.log('Found N/A value - returning 0 impact');
            return 0;
        }

        if (factor === "Opposition's Case") {
            if (normalizedValue === 'STRONG') {
                console.log('Found STRONG Opposition - returning negative impact');
                return this.settings.factorImpacts.weak;
            }
            if (normalizedValue === 'WEAK') {
                console.log('Found WEAK Opposition - returning positive impact');
                return this.settings.factorImpacts.strong;
            }
        } else {
            if (normalizedValue === 'STRONG') {
                console.log('Found STRONG value - returning positive impact');
                return this.settings.factorImpacts.strong;
            }
            if (normalizedValue === 'WEAK') {
                console.log('Found WEAK value - returning negative impact');
                return this.settings.factorImpacts.weak;
            }
        }

        console.log(`No matching criteria found for ${value} - treating as N/A`);
        return 0;
    }

    calculateChanceNodeAdjustments() {
        let baseProbability = this.settings.probabilityScale[this.probabilityCategory] || 0.5;
        let totalAdjustment = 0;
        let factorImpacts = {};
        let limitMessage = '';

        console.log('Initial probability:', baseProbability);

        const factors = {
            'Documentary Evidence': this.factorDocEvidence,
            'Witness Testimony': this.factorWitness,
            'Legal Precedents': this.factorLegalPrecedents,
            'Expert Opinions': this.factorExpertOpinions,
            "Opposition's Case": this.factorOppositionCase
        };

        console.log('Evaluating factors:', factors);

        let adjustmentCount = 0;

        for (const [factor, value] of Object.entries(factors)) {
            const impact = this.getFactorImpact(value, factor);
            console.log(`Factor ${factor}: value=${value}, impact=${impact}`);
            
            if (impact !== 0) {
                totalAdjustment += impact;
                adjustmentCount++;
                
                factorImpacts[factor] = {
                    percentageChange: impact * 100,
                    monetaryImpact: this.originalExpectedGain * impact,
                    presentValue: this.calculatePresentValue(this.expectedGain * impact)
                };
            }
        }

        console.log(`Total adjustment: ${totalAdjustment} from ${adjustmentCount} factors`);
        console.log('Factor impacts:', factorImpacts);

        let finalProbability = baseProbability + totalAdjustment;
        
        console.log('Final probability before limits:', finalProbability);
        
        if (finalProbability > this.settings.maxProbability) {
            finalProbability = this.settings.maxProbability;
            limitMessage = `Probability capped at ${this.settings.maxProbability * 100}%`;
        } else if (finalProbability < this.settings.minProbability) {
            finalProbability = this.settings.minProbability;
            limitMessage = `Probability floored at ${this.settings.minProbability * 100}%`;
        }

        console.log('Final probability after limits:', finalProbability);
        console.log('Limit message:', limitMessage);

        return {
            baseProbability,
            finalProbability,
            totalAdjustment,
            factorImpacts,
            limitMessage,
            adjustmentCount
        };
    }

    calculateResults() {
        const chanceNodes = this.calculateChanceNodeAdjustments();
        
        const baseEmv = {
            display: this.originalExpectedGain * chanceNodes.baseProbability,
            calc: this.expectedGain * chanceNodes.baseProbability
        };
        
        const adjustedEmv = {
            display: this.originalExpectedGain * chanceNodes.finalProbability,
            calc: this.expectedGain * chanceNodes.finalProbability
        };

        const winLegalCosts = this.calculateLegalCosts(true, this.originalExpectedGain);
        const loseLegalCosts = this.calculateLegalCosts(false);

        // NEW: Calculate EMVs with legal costs
        const baseEmvWithLegalCosts = {
            display: (this.originalExpectedGain - winLegalCosts) * chanceNodes.baseProbability,
            calc: (this.expectedGain - winLegalCosts) * chanceNodes.baseProbability
        };

        const adjustedEmvWithLegalCosts = {
            display: (this.originalExpectedGain - winLegalCosts) * chanceNodes.finalProbability,
            calc: (this.expectedGain - winLegalCosts) * chanceNodes.finalProbability
        };

        const lossEmvWithLegalCosts = {
            display: (this.originalExpectedLoss * (1 - chanceNodes.finalProbability)) - loseLegalCosts,
            calc: (this.expectedLoss * (1 - chanceNodes.finalProbability)) - loseLegalCosts
        };

        const results = {
            batna: {
                amount: this.originalBatna,
                presentValue: this.calculatePresentValue(this.batna),
                note: this.batnaNote
            },
            watna: {
                amount: this.originalWatna,
                presentValue: this.calculatePresentValue(this.watna),
                note: this.watnaNote
            },
            netMaxGain: {
                amount: this.originalBatna - winLegalCosts,
                presentValue: this.calculatePresentValue(this.batna - winLegalCosts)
            },
            netMaxLoss: {
                amount: this.originalWatna - loseLegalCosts,
                presentValue: this.calculatePresentValue(this.watna - loseLegalCosts)
            },
            emv: {
                base: {
                    amount: baseEmv.display,
                    presentValue: this.calculatePresentValue(baseEmv.calc)
                },
                adjusted: {
                    amount: adjustedEmv.display,
                    presentValue: this.calculatePresentValue(adjustedEmv.calc)
                },
                baseWithLegalCosts: {
                    amount: baseEmvWithLegalCosts.display,
                    presentValue: this.calculatePresentValue(baseEmvWithLegalCosts.calc)
                },
                adjustedWithLegalCosts: {
                    amount: adjustedEmvWithLegalCosts.display,
                    presentValue: this.calculatePresentValue(adjustedEmvWithLegalCosts.calc)
                }
            },
            lossEmv: {
                amount: this.originalExpectedLoss,
                presentValue: this.calculatePresentValue(this.expectedLoss),
                withLegalCosts: {
                    amount: lossEmvWithLegalCosts.display,
                    presentValue: this.calculatePresentValue(lossEmvWithLegalCosts.calc)
                }
            },
            chanceNodes: {
                totalAdjustmentPercentage: chanceNodes.totalAdjustment * 100,
                monetaryImpact: adjustedEmv.display - baseEmv.display,
                presentValueOfImpact: this.calculatePresentValue(adjustedEmv.calc - baseEmv.calc),
                limitMessage: chanceNodes.limitMessage,
                factorImpacts: chanceNodes.factorImpacts
            },
            probabilities: {
                base: chanceNodes.baseProbability * 100,
                adjusted: chanceNodes.finalProbability * 100,
                baseLoss: (1 - chanceNodes.baseProbability) * 100,
                adjustedLoss: (1 - chanceNodes.finalProbability) * 100
            },
            settlementOffer: {
                amount: adjustedEmv.display * this.settings.settlementOfferPercentage,
                presentValue: this.calculatePresentValue(adjustedEmv.calc * this.settings.settlementOfferPercentage)
            },
            legalCosts: {
                win: winLegalCosts,
                lose: loseLegalCosts,
                isContingency: this.useContingency
            }
        };

        console.log('Final results:', results);
        return results;
    }
}

window.RiskAnalysisCalculator = RiskAnalysisCalculator;