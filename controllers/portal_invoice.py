from odoo.addons.account.controllers.portal import PortalAccount
from odoo.exceptions import AccessError, MissingError
from odoo.http import request


class DentalLabPortalAccount(PortalAccount):
    """Use the Dental Lab invoice report (report_dental_lab_invoice_document)
    for customer invoices in the portal: on-page view, print and Download."""

    DENTAL_INVOICE_REPORT = 'dental_lab.action_report_dental_lab_invoice'
    DENTAL_INVOICE_MOVE_TYPES = ('out_invoice', 'out_refund')

    def _dental_use_report(self, move):
        return move._name == 'account.move' and move.move_type in self.DENTAL_INVOICE_MOVE_TYPES

    def _show_report(self, model, report_type, report_ref, download=False):
        # Covers report_type html (iframe of the invoice page), pdf (print) and text.
        if self._dental_use_report(model):
            report_ref = self.DENTAL_INVOICE_REPORT
        return super()._show_report(model, report_type, report_ref, download=download)

    def portal_my_invoice_detail(self, invoice_id, access_token=None, report_type=None, download=False, **kw):
        # Standard Odoo serves the PDF stored at posting time on "Download"
        # (generated with the default invoice template): serve ours instead.
        if report_type == 'pdf' and download:
            try:
                invoice_sudo = self._document_check_access('account.move', invoice_id, access_token)
            except (AccessError, MissingError):
                return request.redirect('/my')
            if invoice_sudo.state == 'posted' and self._dental_use_report(invoice_sudo):
                return self._show_report(
                    model=invoice_sudo, report_type='pdf',
                    report_ref=self.DENTAL_INVOICE_REPORT, download=True,
                )
        return super().portal_my_invoice_detail(invoice_id, access_token=access_token, report_type=report_type, download=download, **kw)