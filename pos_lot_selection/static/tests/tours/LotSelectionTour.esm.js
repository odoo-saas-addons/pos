/** @odoo-module */
/*
    Copyright 2023 Trobz Consulting
    License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl)
*/

import * as Chrome from "@point_of_sale/../tests/tours/utils/chrome_util";
import * as Dialog from "@point_of_sale/../tests/tours/utils/dialog_util";
import * as PaymentScreen from "@point_of_sale/../tests/tours/utils/payment_screen_util";
import * as ProductScreen from "@point_of_sale/../tests/tours/utils/product_screen_util";
import * as ReceiptScreen from "@point_of_sale/../tests/tours/utils/receipt_screen_util";
import {registry} from "@web/core/registry";

export function checkSuggestedLot(number) {
    return [
        {
            content: `check lot '${number}' is suggested`,
            trigger: `.options-dropdown .option:contains("${number}")`,
        },
    ];
}

export function selectLotNumber(number) {
    return [
        {
            content: "set lot input",
            trigger: ".list-line-input:first",
            run: "edit " + number,
        },
        Dialog.confirm(),
    ];
}

registry.category("web_tour.tours").add("LotSelectionTour", {
    test: true,
    url: "/pos/ui",
    steps: () =>
        [
            Chrome.startPoS(),
            Dialog.confirm("Open Register"),
            ProductScreen.clickDisplayedProduct("Lot Product 1"),
            checkSuggestedLot("10120000515"),
            checkSuggestedLot("10120000516"),
            selectLotNumber("10120000515"),
            ProductScreen.selectedOrderlineHas("Lot Product 1"),
            ProductScreen.clickPayButton(),
            PaymentScreen.clickPaymentMethod("Cash"),
            PaymentScreen.clickValidate(),
            ReceiptScreen.trackingMethodIsLot(),
            Chrome.endTour(),
        ].flat(),
});

registry.category("web_tour.tours").add("ClickLotIconTour", {
    test: true,
    url: "/pos/ui",
    steps: () =>
        [
            Chrome.startPoS(),
            Dialog.confirm("Open Register"),
            ProductScreen.clickDisplayedProduct("Lot Product 1"),
            selectLotNumber("10120000515"),
            ProductScreen.clickReview(),
            ProductScreen.clickLotIcon(),
            {
                content: "edit lot input to display suggestions",
                trigger: ".list-line-input:first",
                run: "edit 1012000051",
            },
            checkSuggestedLot("10120000517"),
            selectLotNumber("10120000517"),
            ProductScreen.clickPayButton(),
            PaymentScreen.clickPaymentMethod("Cash"),
            PaymentScreen.clickValidate(),
            ReceiptScreen.trackingMethodIsLot(),
            Chrome.endTour(),
        ].flat(),
});
