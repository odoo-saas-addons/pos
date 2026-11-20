# Copyright 2023 Trobz Consulting
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl).

import odoo.tests

from odoo.addons.point_of_sale.tests.test_frontend import TestPointOfSaleHttpCommon


@odoo.tests.tagged("post_install", "-at_install")
class TestLotSelection(TestPointOfSaleHttpCommon):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()

        cls.lot_product_1 = cls.env["product.product"].create(
            {
                "name": "Lot Product 1",
                "type": "consu",
                "is_storable": True,
                "tracking": "lot",
                "categ_id": cls.env.ref("product.product_category_all").id,
                "available_in_pos": True,
            }
        )
        lots = cls.env["stock.lot"].create(
            [
                {
                    "name": "10120000515",
                    "product_id": cls.lot_product_1.id,
                    "company_id": cls.env.company.id,
                },
                {
                    "name": "10120000516",
                    "product_id": cls.lot_product_1.id,
                    "company_id": cls.env.company.id,
                },
                {
                    "name": "10120000517",
                    "product_id": cls.lot_product_1.id,
                    "company_id": cls.env.company.id,
                },
            ]
        )
        location_id = cls.main_pos_config.picking_type_id.default_location_src_id.id
        for lot_id in (lots[0].id, lots[1].id):
            cls.env["stock.quant"].with_context(inventory_mode=True).create(
                {
                    "product_id": cls.lot_product_1.id,
                    "inventory_quantity": 100,
                    "location_id": location_id,
                    "lot_id": lot_id,
                }
            ).action_apply_inventory()
        # Lot available in the company but outside the PoS source location:
        # only this module will suggest it.
        cls.non_pos_location = cls.env["stock.location"].create(
            {
                "name": "Storage (not in PoS)",
                "usage": "internal",
                "location_id": cls.main_pos_config.picking_type_id.warehouse_id.view_location_id.id,  # noqa: E501
                "company_id": cls.env.company.id,
            }
        )
        cls.env["stock.quant"].with_context(inventory_mode=True).create(
            {
                "product_id": cls.lot_product_1.id,
                "inventory_quantity": 100,
                "location_id": cls.non_pos_location.id,
                "lot_id": lots[2].id,
            }
        ).action_apply_inventory()

    def test_lot_selection(self):
        self.main_pos_config.with_user(self.pos_user).open_ui()
        self.start_tour(
            "/pos/ui?config_id=%d" % self.main_pos_config.id,
            "LotSelectionTour",
            login="pos_user",
        )

    def test_click_lot_icon(self):
        self.main_pos_config.with_user(self.pos_user).open_ui()
        self.start_tour(
            "/pos/ui?config_id=%d" % self.main_pos_config.id,
            "ClickLotIconTour",
            login="pos_user",
        )
