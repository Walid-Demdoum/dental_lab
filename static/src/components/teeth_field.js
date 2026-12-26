/** @odoo-module **/
import { Component, useState } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { Dialog } from "@web/core/dialog/dialog";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { _t } from "@web/core/l10n/translation";
import {
    CHART_HEIGHT,
    CHART_WIDTH,
    MIDLINE_X,
    OCCLUSAL_Y,
    TEETH,
    getAntagonists,
} from "@dental_lab/odontogram/odontogram_data";

function parseTeeth(value) {
    return (value || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

const CHART = {
    teeth: TEETH,
    width: CHART_WIDTH,
    height: CHART_HEIGHT,
    midlineX: MIDLINE_X,
    occlusalY: OCCLUSAL_Y,
};

export class OdontogramDialog extends Component {
    static template = "dental_lab.OdontogramDialog";
    static components = { Dialog };
    static props = {
        selected: Array,
        onApply: Function,
        close: Function,
    };

    setup() {
        this.chart = CHART;
        this.state = useState({ selected: [...this.props.selected] });
    }

    get title() {
        return _t("Select Teeth (FDI)");
    }

    get selectedLabel() {
        return this.sortedSelection.length ? this.sortedSelection.join(", ") : _t("None");
    }

    get sortedSelection() {
        return [...this.state.selected].sort((a, b) => Number(a) - Number(b));
    }

    isSelected(key) {
        return this.state.selected.includes(key);
    }

    toothClass(key) {
        if (this.isSelected(key)) {
            return "o_dental_tooth active";
        }
        const isAntagonist = getAntagonists(this.state.selected).includes(key);
        return isAntagonist ? "o_dental_tooth antagonist" : "o_dental_tooth";
    }

    toggle(key) {
        const idx = this.state.selected.indexOf(key);
        if (idx === -1) {
            this.state.selected.push(key);
        } else {
            this.state.selected.splice(idx, 1);
        }
    }

    clear() {
        this.state.selected.length = 0;
    }

    apply() {
        this.props.onApply(this.sortedSelection);
        this.props.close();
    }
}

export class TeethField extends Component {
    static template = "dental_lab.TeethField";
    static props = { ...standardFieldProps };

    setup() {
        this.dialog = useService("dialog");
    }

    get value() {
        return this.props.record.data[this.props.name] || "";
    }

    openOdontogram() {
        if (this.props.readonly) {
            return;
        }
        this.dialog.add(OdontogramDialog, {
            selected: parseTeeth(this.value),
            onApply: (teeth) =>
                this.props.record.update({ [this.props.name]: teeth.join(", ") }),
        });
    }
}

registry.category("fields").add("dental_teeth", {
    component: TeethField,
    displayName: _t("Dental Teeth (Odontogram)"),
    supportedTypes: ["char"],
});