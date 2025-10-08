// results-display.js

class ResultsDisplay {
    constructor(containerId) {
        this.containerId = containerId;
    }

    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    formatPercentage(value) {
        return `${value.toFixed(2)}%`;
    }

    createResultRow(label, value, presentValue = null) {
        const row = document.createElement('div');
        row.className = 'result-row';
        
        const labelEl = document.createElement('div');
        labelEl.className = 'result-label';
        labelEl.textContent = label;
        
        const valueEl = document.createElement('div');
        valueEl.className = 'result-value';
        valueEl.textContent = value;
        
        row.appendChild(labelEl);
        row.appendChild(valueEl);

        if (presentValue !== null) {
            const pvEl = document.createElement('div');
            pvEl.className = 'result-pv';
            pvEl.textContent = `PV: ${presentValue}`;
            row.appendChild(pvEl);
        }

        return row;
    }

    createLegalCostsSection(legalCosts) {
        const section = document.createElement('div');
        section.className = 'results-section';

        const titleEl = document.createElement('h3');
        titleEl.className = 'section-title';
        titleEl.textContent = 'Legal Costs Analysis';
        section.appendChild(titleEl);

        const feeTypeEl = document.createElement('div');
        feeTypeEl.className = 'fee-type-info';
        feeTypeEl.textContent = legalCosts.isContingency ? 
            'Fee Structure: Contingency Fee' : 
            'Fee Structure: Standard Legal Costs';
        section.appendChild(feeTypeEl);

        section.appendChild(this.createResultRow(
            'Legal Costs (Win Scenario)', 
            this.formatCurrency(legalCosts.win)
        ));
        section.appendChild(this.createResultRow(
            'Legal Costs (Lose Scenario)', 
            this.formatCurrency(legalCosts.lose)
        ));

        return section;
    }

    displayResults(results) {
        const container = document.getElementById('text-results');
        if (!container) {
            console.error('Text results container not found');
            return;
        }

        container.innerHTML = '';
        container.classList.add('visible');

        const sections = document.createElement('div');
        sections.className = 'results-sections';

        // Legal Costs Section
        sections.appendChild(this.createLegalCostsSection(results.legalCosts));

        // BATNA Analysis
        sections.appendChild(this.createSection('BATNA Analysis', [
            ['BATNA Amount', 
                this.formatCurrency(results.batna.amount),
                this.formatCurrency(results.batna.presentValue)],
            ['Net Maximum Potential Gain', 
                this.formatCurrency(results.netMaxGain.amount),
                this.formatCurrency(results.netMaxGain.presentValue)]
        ]));

        // WATNA Analysis
        sections.appendChild(this.createSection('WATNA Analysis', [
            ['WATNA Amount', 
                this.formatCurrency(results.watna.amount),
                this.formatCurrency(results.watna.presentValue)],
            ['Net Maximum Potential Loss', 
                this.formatCurrency(results.netMaxLoss.amount),
                this.formatCurrency(results.netMaxLoss.presentValue)]
        ]));

        // Expected Monetary Values
        sections.appendChild(this.createSection('Expected Monetary Values', [
            ['EMV (Expected Gain)', 
                this.formatCurrency(results.emv.base.amount),
                this.formatCurrency(results.emv.base.presentValue)],
            ['EMV with Legal Costs',
                this.formatCurrency(results.emv.baseWithLegalCosts.amount),
                this.formatCurrency(results.emv.baseWithLegalCosts.presentValue)],
            ['Loss EMV', 
                this.formatCurrency(results.lossEmv.amount),
                this.formatCurrency(results.lossEmv.presentValue)],
            ['Loss EMV with Legal Costs',
                this.formatCurrency(results.lossEmv.withLegalCosts.amount),
                this.formatCurrency(results.lossEmv.withLegalCosts.presentValue)]
        ]));

        // Chance Node Adjustments
        const chanceNodesSection = this.createSection('Chance Node Adjustments', [
            ['Total Percentage Change', 
                this.formatPercentage(results.chanceNodes.totalAdjustmentPercentage)],
            ['Total Monetary Change', 
                this.formatCurrency(results.chanceNodes.monetaryImpact),
                this.formatCurrency(results.chanceNodes.presentValueOfImpact)]
        ]);

        if (results.chanceNodes.limitMessage) {
            const message = document.createElement('div');
            message.className = 'adjustment-message';
            message.textContent = results.chanceNodes.limitMessage;
            chanceNodesSection.insertBefore(message, chanceNodesSection.firstChild);
        }

        sections.appendChild(chanceNodesSection);

        // Individual Factor Impacts
        const factorNames = {
            'Documentary Evidence': 'docEvidence',
            'Witness Testimony': 'witness',
            'Legal Precedents': 'legalPrecedents',
            'Expert Opinions': 'expertOpinions',
            "Opposition's Case": 'oppositionCase'
        };

        for (const [label, key] of Object.entries(factorNames)) {
            const impact = results.chanceNodes.factorImpacts[label];
            if (impact) {
                sections.appendChild(this.createSection(`${label} Impact`, [
                    ['Percentage Change', this.formatPercentage(impact.percentageChange)],
                    ['Monetary Impact', 
                        this.formatCurrency(impact.monetaryImpact),
                        this.formatCurrency(impact.presentValue)]
                ]));
            }
        }

        // EMV and Probabilities
        sections.appendChild(this.createSection('Final EMV and Probabilities', [
            ['Adjusted EMV', 
                this.formatCurrency(results.emv.adjusted.amount),
                this.formatCurrency(results.emv.adjusted.presentValue)],
            ['Adjusted EMV with Legal Costs',
                this.formatCurrency(results.emv.adjustedWithLegalCosts.amount),
                this.formatCurrency(results.emv.adjustedWithLegalCosts.presentValue)],
            ['Base Win Probability', this.formatPercentage(results.probabilities.base)],
            ['Adjusted Win Probability', this.formatPercentage(results.probabilities.adjusted)],
            ['Base Loss Probability', this.formatPercentage(results.probabilities.baseLoss)],
            ['Adjusted Loss Probability', this.formatPercentage(results.probabilities.adjustedLoss)]
        ]));

        // Settlement Offer
        sections.appendChild(this.createSection('Settlement Analysis', [
            ['Potential Settlement Offer', 
                this.formatCurrency(results.settlementOffer.amount),
                this.formatCurrency(results.settlementOffer.presentValue)]
        ]));

        container.appendChild(sections);
    }

    createSection(title, rows) {
        const section = document.createElement('div');
        section.className = 'results-section';

        const titleEl = document.createElement('h3');
        titleEl.className = 'section-title';
        titleEl.textContent = title;
        section.appendChild(titleEl);

        rows.forEach(([label, value, pv]) => {
            section.appendChild(this.createResultRow(label, value, pv));
        });

        return section;
    }
}

// Make it globally available
window.ResultsDisplay = ResultsDisplay;