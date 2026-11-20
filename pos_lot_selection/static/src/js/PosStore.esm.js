/*
    Copyright 2023 Dixmit
    License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl)
*/

import {patch} from "@web/core/utils/patch";
import {PosStore} from "@point_of_sale/app/store/pos_store";

patch(PosStore.prototype, {
    editLots(product, packLotLinesToEdit) {
        // Keep the product being edited available for the lot suggestion popup.
        this.selectedProduct = product;
        return super.editLots(product, packLotLinesToEdit);
    },
});
