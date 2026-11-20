/*
    Copyright 2023 Dixmit
    Copyright 2022 Camptocamp
    License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl)
*/

import {onWillStart} from "@odoo/owl";
import {ConnectionLostError} from "@web/core/network/rpc";
import {EditListPopup} from "@point_of_sale/app/store/select_lot_popup/select_lot_popup";
import {_t} from "@web/core/l10n/translation";
import {patch} from "@web/core/utils/patch";
import {useService} from "@web/core/utils/hooks";

patch(EditListPopup.prototype, {
    setup() {
        super.setup();
        if (this.props.title !== _t("Lot/Serial Number(s) Required")) {
            return;
        }
        this.pos = useService("pos");
        onWillStart(async () => {
            const product = this.pos.selectedProduct;
            if (!product) {
                return;
            }
            try {
                const lots = await this.pos.data.call(
                    "product.product",
                    "get_available_lots_for_pos",
                    [[product.id], this.pos.company.id]
                );
                // Owl awaits onWillStart before rendering the popup, so the
                // merged options are in place before the first render.
                this.props.options = [
                    ...new Set([...this.props.options, ...lots.map((lot) => lot.name)]),
                ];
            } catch (error) {
                if (!(error instanceof ConnectionLostError)) {
                    throw error;
                }
            }
        });
    },
});
