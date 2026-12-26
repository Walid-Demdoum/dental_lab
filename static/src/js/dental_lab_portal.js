/** @odoo-module **/
// dental_lab/static/src/js/dental_lab_portal.js
import {
    CHART_HEIGHT,
    CHART_WIDTH,
    MIDLINE_X,
    OCCLUSAL_Y,
    TEETH,
    getAntagonists,
} from "@dental_lab/odontogram/odontogram_data";

var SVG_NS = 'http://www.w3.org/2000/svg';

var currentTeethInput = null;

function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var key in attrs) {
        el.setAttribute(key, attrs[key]);
    }
    return el;
}

function buildTooth(tooth) {
    var g = svgEl('g', { 'class': 'dental-tooth', 'data-tooth': tooth.key });
    g.appendChild(svgEl('path', { d: tooth.path, transform: tooth.transform }));

    var label = svgEl('text', {
        x: tooth.labelX,
        y: tooth.labelY,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        'class': 'dental-tooth-label',
    });
    label.textContent = tooth.key;
    g.appendChild(label);
    return g;
}

function buildOdontogram(chart) {
    if (chart.dataset.built) {
        return;
    }
    var svg = svgEl('svg', {
        viewBox: '0 0 ' + CHART_WIDTH + ' ' + CHART_HEIGHT,
        'class': 'dental-odontogram-svg',
    });

    svg.appendChild(svgEl('line', {
        x1: MIDLINE_X, y1: 10, x2: MIDLINE_X, y2: CHART_HEIGHT - 10,
        'class': 'dental-midline-guide',
    }));
    svg.appendChild(svgEl('line', {
        x1: 10, y1: OCCLUSAL_Y, x2: CHART_WIDTH - 10, y2: OCCLUSAL_Y,
        'class': 'dental-midline-guide',
    }));

    // Patient's right is displayed on the left
    [['R', 14, 'start'], ['L', CHART_WIDTH - 14, 'end']].forEach(function (side) {
        var text = svgEl('text', {
            x: side[1], y: OCCLUSAL_Y - 8, 'text-anchor': side[2], 'class': 'dental-side-label',
        });
        text.textContent = side[0];
        svg.appendChild(text);
    });

    TEETH.forEach(function (tooth) {
        svg.appendChild(buildTooth(tooth));
    });

    chart.appendChild(svg);
    chart.dataset.built = '1';
}

function getSelectedTeeth(chart) {
    return Array.prototype.slice.call(chart.querySelectorAll('.dental-tooth.active'))
        .map(function (g) { return g.dataset.tooth; })
        .sort(function (a, b) { return Number(a) - Number(b); });
}

function updateSelectedPreview(chart, preview) {
    var selected = getSelectedTeeth(chart);
    var antagonists = getAntagonists(selected);
    Array.prototype.slice.call(chart.querySelectorAll('.dental-tooth')).forEach(function (g) {
        g.classList.toggle('antagonist', antagonists.indexOf(g.dataset.tooth) !== -1);
    });
    preview.textContent = selected.length ? selected.join(', ') : 'None';
}

function showOdontogramModal(modalEl) {
    modalEl.classList.add('show');
    modalEl.style.display = 'block';
    modalEl.removeAttribute('aria-hidden');
    document.body.classList.add('modal-open');

    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop fade show';
    backdrop.id = 'dental-odontogram-backdrop';
    backdrop.addEventListener('click', function () {
        hideOdontogramModal(modalEl);
    });
    document.body.appendChild(backdrop);
}

function hideOdontogramModal(modalEl) {
    modalEl.classList.remove('show');
    modalEl.style.display = 'none';
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');

    var backdrop = document.getElementById('dental-odontogram-backdrop');
    if (backdrop) {
        backdrop.remove();
    }
}

function openOdontogramModal(input) {
    var modalEl = document.getElementById('dental-odontogram-modal');
    var chart = document.getElementById('dental-odontogram-chart');
    var preview = document.getElementById('dental-odontogram-selected');
    if (!modalEl || !chart || !preview) {
        return;
    }

    buildOdontogram(chart);
    currentTeethInput = input;

    var current = (input.value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    Array.prototype.slice.call(chart.querySelectorAll('.dental-tooth')).forEach(function (g) {
        g.classList.toggle('active', current.indexOf(g.dataset.tooth) !== -1);
    });
    updateSelectedPreview(chart, preview);

    showOdontogramModal(modalEl);
}

function initOdontogramModal() {
    var modalEl = document.getElementById('dental-odontogram-modal');
    var chart = document.getElementById('dental-odontogram-chart');
    var preview = document.getElementById('dental-odontogram-selected');
    var applyBtn = document.getElementById('dental-odontogram-apply');
    if (!modalEl || !chart || !applyBtn) {
        return;
    }

    chart.addEventListener('click', function (ev) {
        var tooth = ev.target.closest('.dental-tooth');
        if (!tooth) {
            return;
        }
        tooth.classList.toggle('active');
        updateSelectedPreview(chart, preview);
    });

    Array.prototype.slice.call(modalEl.querySelectorAll('.dental-odontogram-close')).forEach(function (btn) {
        btn.addEventListener('click', function () {
            hideOdontogramModal(modalEl);
        });
    });

    applyBtn.addEventListener('click', function () {
        if (currentTeethInput) {
            currentTeethInput.value = getSelectedTeeth(chart).join(', ');
            currentTeethInput.dispatchEvent(new Event('change'));
            syncRowQuantity(currentTeethInput.closest('.dental-line-row'));
        }
        hideOdontogramModal(modalEl);
    });

    document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && modalEl.classList.contains('show')) {
            hideOdontogramModal(modalEl);
        }
    });
}

function syncRowQuantity(row) {
    var teethInput = row.querySelector('.dental-teeth-input');
    var qtyInput = row.querySelector('.dental-quantity-input');
    if (!teethInput || !qtyInput) {
        return;
    }
    var teeth = (teethInput.value || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    qtyInput.value = teeth.length;
}

function initAttachments() {
    var section = document.querySelector('.dental-attachments');
    if (!section) {
        return;
    }
    var orderId = section.dataset.orderId;
    var form = section.closest('form');
    var csrfInput = form && form.querySelector('input[name="csrf_token"]');

    section.addEventListener('click', function (ev) {
        var delBtn = ev.target.closest('.dental-remove-attachment');
        if (!delBtn || !orderId || orderId === '0' || !csrfInput) {
            return;
        }
        var formData = new FormData();
        formData.append('csrf_token', csrfInput.value);
        fetch('/my/dental-orders/' + orderId + '/attachment/' + delBtn.dataset.attachmentId + '/delete', {
            method: 'POST',
            body: formData,
        }).then(function (resp) {
            if (resp.ok) {
                delBtn.closest('li').remove();
            }
        });
    });
}


function initDentalLines() {
    var container = document.getElementById('dental-lines-container');
    var addBtn = document.getElementById('dental-add-line');
    if (!container || !addBtn) {
        return;
    }
    var products = JSON.parse(container.dataset.products || '[]');
    Array.prototype.slice.call(container.querySelectorAll('.dental-line-row')).forEach(syncRowQuantity);
    var nextIndex = container.querySelectorAll('.dental-line-row').length;

    function buildRow(index) {
    var row = document.createElement('div');
    row.className = 'o_dl_line dental-line-row';
    row.innerHTML =
            '<div class="o_dl_cell">' +
                '<span class="o_dl_cell_label">Teeth</span>' +
                '<div class="o_dl_teeth">' +
                    '<input type="text" class="o_dl_input dental-teeth-input" readonly="readonly" required="required" placeholder="Select..." name="lines-' + index + '-teeth"/>' +
                    '<button type="button" class="btn btn-sm btn-light border dental-select-teeth" title="Select teeth">' +
                        '<img src="/dental_lab/static/src/img/tooth.svg" alt="" width="18" height="18"/>' +
                    '</button>' +
                '</div>' +
            '</div>' +
            '<div class="o_dl_cell">' +
                '<span class="o_dl_cell_label">Element Type</span>' +
                '<select class="form-select o_dl_input dental-product-select" required="required" name="lines-' + index + '-product_tmpl_id"></select>' +
            '</div>' +
            '<div class="o_dl_cell">' +
                '<span class="o_dl_cell_label">Description</span>' +
                '<input type="text" class="o_dl_input" name="lines-' + index + '-description"/>' +
            '</div>' +
            '<div class="o_dl_cell">' +
                '<span class="o_dl_cell_label">Qty</span>' +
                '<input type="number" min="1" class="o_dl_input text-md-end dental-quantity-input" readonly="readonly" name="lines-' + index + '-quantity" value="1"/>' +
            '</div>' +
            '<div class="o_dl_cell">' +
                '<button type="button" class="btn btn-link o_dl_remove dental-remove-line" title="Delete line"><i class="fa fa-trash-o"></i></button>' +
            '</div>';

        var select = row.querySelector('.dental-product-select');
        select.appendChild(new Option('-- Select --', ''));
        products.forEach(function (p) {
            select.appendChild(new Option(p.name, p.id));
        });
        return row;
    }

    addBtn.addEventListener('click', function () {
        container.appendChild(buildRow(nextIndex));
        nextIndex += 1;
    });

    container.addEventListener('click', function (ev) {
        // Clicking the teeth input or the tooth button opens the odontogram
        var trigger = ev.target.closest('.dental-select-teeth, .dental-teeth-input');
        if (trigger) {
            var teethRow = trigger.closest('.dental-line-row');
            openOdontogramModal(teethRow.querySelector('.dental-teeth-input'));
            return;
        }
        var removeBtn = ev.target.closest('.dental-remove-line');
        if (removeBtn) {
            removeBtn.closest('.dental-line-row').remove();
        }
    });

    var form = container.closest('form');
    if (form) {
        form.addEventListener('submit', function (ev) {
            if (!form.querySelector('.dental-line-row')) {
                ev.preventDefault();
                window.alert('Please add at least one work line before submitting.');
                return;
            }
            var inputs = form.querySelectorAll('.dental-teeth-input');
            var emptyInput = null;
            for (var i = 0; i < inputs.length; i++) {
                if (!inputs[i].value) {
                    emptyInput = inputs[i];
                    break;
                }
            }
            if (emptyInput) {
                ev.preventDefault();
                emptyInput.closest('.dental-line-row').scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.alert('Please select teeth for every work line before submitting.');
            }
        });
    }
}

function initDentalLab() {
    initDentalLines();
    initOdontogramModal();
    initAttachments();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDentalLab);
} else {
    initDentalLab();
}