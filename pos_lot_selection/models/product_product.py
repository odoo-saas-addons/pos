# Copyright 2022 Camptocamp SA
# Copyright 2024 Dixmit
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl)

from odoo import models
from odoo.tools import float_compare


class ProductProduct(models.Model):
    _inherit = "product.product"

    def get_available_lots_for_pos(self, company_id):
        self.ensure_one()
        if not self.is_storable or self.tracking == "none":
            return []
        lots = (
            self.env["stock.lot"]
            .sudo()
            .search(
                [
                    "&",
                    ["product_id", "=", self.id],
                    "|",
                    ["company_id", "=", company_id],
                    ["company_id", "=", False],
                ]
            )
        )
        lots = lots.filtered(
            lambda lot: float_compare(
                lot.product_qty, 0, precision_digits=lot.product_uom_id.rounding
            )
            > 0
        )
        return [lot._get_pos_info() for lot in lots]
