function createVisualization(results) {
    console.log('Creating visualization with results:', results);

    const container = document.getElementById('visualization-container');
    if (!container) {
        console.error('Visualization container not found');
        return;
    }

    const formatCurrency = (number) => {
        if (isNaN(number) || number === null || number === undefined) {
            return '$0';
        }
        return `$${Math.round(number).toLocaleString('en-US')}`;
    };

    // Create controls
    const controls = document.createElement('div');
    controls.className = 'visualization-controls';
    controls.innerHTML = `
        <label class="control-checkbox">
            <input type="checkbox" id="show-present-value" checked>
            Show Present Value
        </label>
        <label class="control-checkbox">
            <input type="checkbox" id="show-adjustments" checked>
            Show with Adjustments
        </label>
        <label class="control-checkbox">
            <input type="checkbox" id="show-legal-costs" checked>
            EMV with Legal Costs
        </label>
    `;

    // Create visualization content
    const vizContent = document.createElement('div');
    vizContent.className = 'visualization-content';
    vizContent.innerHTML = updateVizContent(results, true, true);

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        #results {
            display: flex;
            flex-direction: column;
            gap: 2rem;
        }

        .visualization-controls {
            margin-bottom: 1rem;
            display: flex;
            gap: 1rem;
            padding: 0.5rem 0;
        }

        .control-checkbox {
            font-family: Roboto, sans-serif;
            color: #333333;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
        }

        .visualization-content {
            display: flex;
            flex-direction: column;
            height: 700px;
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid #ddd;
            flex-shrink: 0;
        }

        #text-results {
            margin-top: 2rem;
        }

        .viz-section {
            padding: 1rem;
        }

        .max-gain, .max-loss {
            background: white;
            height: 74px;
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
        }

        .probability-sections {
            flex: 1;
            display: flex;
            flex-direction: column;
        }

        .win-section, .loss-section {
            padding: 1rem;
            transition: all 0.5s ease;
        }

        .win-section {
            background: rgba(57, 224, 9, 0.44);
        }

        .loss-section {
            background: rgba(189, 62, 62, 0.26);
        }

        .probability-divider {
            height: 1px;
            background: #707070;
            margin: 0;
        }

        .value {
            font-size: 1.25rem;
            font-weight: bold;
            margin-bottom: 0.25rem;
        }

        .value.positive {
            color: #1F7A05 !important;
        }

        .value.negative {
            color: #BD3E3E !important;
        }

        .present-value {
            font-size: 0.875rem;
            color: #707070;
            margin-bottom: 0.25rem;
            transition: opacity 0.3s ease;
        }

        .probability {
            font-size: 0.875rem;
        }

        .note {
            margin-top: 0.25rem;
            font-size: 0.875rem;
            color: #707070;
        }

        .label {
            font-weight: 500;
            margin-bottom: 0.5rem;
            color: #333;
        }

        .control-checkbox.disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        .control-checkbox input:disabled {
            cursor: not-allowed;
        }
    `;

    // Clear and append new content
    container.innerHTML = '';
    container.appendChild(controls);
    container.appendChild(vizContent);
    document.head.appendChild(style);

    // Helper function to update visualization content
    function updateVizContent(results, showAdjustments, showLegalCosts) {
        const getEmvValues = () => {
            if (showAdjustments) {
                return showLegalCosts ? {
                    win: {
                        amount: results.emv.adjustedWithLegalCosts.amount,
                        presentValue: results.emv.adjustedWithLegalCosts.presentValue,
                        probability: results.probabilities.adjusted
                    },
                    loss: {
                        amount: results.lossEmv.withLegalCosts.amount,
                        presentValue: results.lossEmv.withLegalCosts.presentValue,
                        probability: results.probabilities.adjustedLoss
                    }
                } : {
                    win: {
                        amount: results.emv.adjusted.amount,
                        presentValue: results.emv.adjusted.presentValue,
                        probability: results.probabilities.adjusted
                    },
                    loss: {
                        amount: results.lossEmv.amount,
                        presentValue: results.lossEmv.presentValue,
                        probability: results.probabilities.adjustedLoss
                    }
                };
            } else {
                return showLegalCosts ? {
                    win: {
                        amount: results.emv.baseWithLegalCosts.amount,
                        presentValue: results.emv.baseWithLegalCosts.presentValue,
                        probability: results.probabilities.base
                    },
                    loss: {
                        amount: results.lossEmv.withLegalCosts.amount,
                        presentValue: results.lossEmv.withLegalCosts.presentValue,
                        probability: results.probabilities.baseLoss
                    }
                } : {
                    win: {
                        amount: results.emv.base.amount,
                        presentValue: results.emv.base.presentValue,
                        probability: results.probabilities.base
                    },
                    loss: {
                        amount: results.lossEmv.amount,
                        presentValue: results.lossEmv.presentValue,
                        probability: results.probabilities.baseLoss
                    }
                };
            }
        };

        const emvValues = getEmvValues();
        const legalCostsText = showLegalCosts ? " (with legal costs)" : "";

        return `
            <div class="viz-section max-gain">
                <div class="label">Max Gain (BATNA - Legal Costs)</div>
                <div class="value ${results.netMaxGain.amount >= 0 ? 'positive' : 'negative'}">
                    ${formatCurrency(results.netMaxGain.amount)}
                </div>
                <div class="present-value">
                    Present Value: ${formatCurrency(results.netMaxGain.presentValue)}
                </div>
                ${results.batna.note ? `<div class="note">${results.batna.note}</div>` : ''}
            </div>

            <div class="viz-section probability-sections">
                <div class="win-section" style="height: ${emvValues.win.probability}%">
                    <div class="label">EMV: Estimated Monetary Value for WIN${legalCostsText}</div>    
                    <div class="value ${emvValues.win.amount >= 0 ? 'positive' : 'negative'}">
                        ${formatCurrency(emvValues.win.amount)}
                    </div>
                    <div class="present-value">
                        Present Value: ${formatCurrency(emvValues.win.presentValue)}
                    </div>
                    <div class="probability">
                        ${Math.round(emvValues.win.probability)}%
                    </div>
                </div>
                <div class="probability-divider"></div>
                <div class="loss-section" style="height: ${emvValues.loss.probability}%">
                    <div class="label">EMV: Estimated Monetary Value for LOSS${legalCostsText}</div>    
                    <div class="value ${emvValues.loss.amount >= 0 ? 'positive' : 'negative'}">
                        ${formatCurrency(emvValues.loss.amount)}
                    </div>
                    <div class="present-value">
                        Present Value: ${formatCurrency(emvValues.loss.presentValue)}
                    </div>
                    <div class="probability">
                        ${Math.round(emvValues.loss.probability)}%
                    </div>
                </div>
            </div>

            <div class="viz-section max-loss">      
                <div class="label">Max Loss (WATNA - Legal Costs)</div>
                <div class="value ${results.netMaxLoss.amount >= 0 ? 'positive' : 'negative'}">
                    ${formatCurrency(results.netMaxLoss.amount)}
                </div>
                <div class="present-value">
                    Present Value: ${formatCurrency(results.netMaxLoss.presentValue)}
                </div>
                ${results.watna.note ? `<div class="note">${results.watna.note}</div>` : ''}
            </div>
        `;
    }

    // Add event listeners for checkboxes
    const showPVCheckbox = container.querySelector('#show-present-value');
    const showAdjustmentsCheckbox = container.querySelector('#show-adjustments');
    const showLegalCostsCheckbox = container.querySelector('#show-legal-costs');
    
    const updateVisualization = () => {
        vizContent.innerHTML = updateVizContent(
            results, 
            showAdjustmentsCheckbox.checked,
            showLegalCostsCheckbox.checked
        );
    };

    if (showPVCheckbox) {
        showPVCheckbox.addEventListener('change', (e) => {
            const presentValueElements = container.querySelectorAll('.present-value');
            presentValueElements.forEach(el => {
                if (e.target.checked) {
                    el.style.opacity = '0';
                    el.style.display = 'block';
                    setTimeout(() => {
                        el.style.opacity = '1';
                    }, 10);
                } else {
                    el.style.opacity = '0';
                    setTimeout(() => {
                        el.style.display = 'none';
                    }, 300);
                }
            });
        });
    }

    if (showAdjustmentsCheckbox) {
        const hasAdjustments = results.chanceNodes.totalAdjustmentPercentage !== 0;
        
        if (!hasAdjustments) {
            showAdjustmentsCheckbox.disabled = true;
            showAdjustmentsCheckbox.parentElement.title = 'No adjustments available';
            showAdjustmentsCheckbox.parentElement.style.opacity = '0.5';
            showAdjustmentsCheckbox.parentElement.style.cursor = 'not-allowed';
        } else {
            showAdjustmentsCheckbox.addEventListener('change', updateVisualization);
        }
    }

    if (showLegalCostsCheckbox) {
        showLegalCostsCheckbox.addEventListener('change', updateVisualization);
    }
}

// Make function globally available
window.createVisualization = createVisualization;