{
    'name': 'Dental Lab Management',
    'version': '18.0.1.0.0',
    'category': 'Services/Dental Lab',
    'summary': 'Manage dental prosthesis work orders between dentists and the lab',
    'description': """
        Dental Lab Management
        ======================
        Allows dentists (portal users) to submit dental prosthesis work orders,
        and lab technicians/managers to process, track and complete them.
    """,
    'author': 'W.Demdoum',
    'depends': ['web','base', 'mail','portal','product','account','barcodes'],
    'data': [
        'security/dental_lab_security.xml',
        'security/ir.model.access.csv',
        'data/dental_lab_sequence.xml',
        'data/dental_lab_stage_data.xml',
        'views/dental_lab_order_views.xml',
        'views/dental_lab_stage_views.xml',
        'views/dental_lab_menus.xml',
        'views/portal_templates.xml',
        'views/login_templates.xml',
        'views/portal_invoice_template.xml',
        'views/res_partner_view.xml',
        'views/account_move_views.xml',
        'reports/dental_order_report.xml',
        'reports/invoice_report.xml',
    ],
    'installable': True,
    'application': True,
    'license': 'LGPL-3',
    'assets': {
        'web.assets_frontend': [
            'dental_lab/static/src/js/dental_lab_portal.js',
            'dental_lab/static/src/scss/portal.scss',
            'dental_lab/static/src/js/dental_lab_theme.js',
        ],
        'web.assets_backend': [
            'dental_lab/static/src/components/teeth_field.js',
            'dental_lab/static/src/components/teeth_field.xml',
            'dental_lab/static/src/components/teeth_field.scss',
            'dental_lab/static/src/components/many2many_binary_3d.js',
            'dental_lab/static/src/components/many2many_binary_3d.xml',
            'dental_lab/static/src/components/many2many_binary_3d.scss',
            'dental_lab/static/src/components/open_exocad_action.js',
            'dental_lab/static/src/components/stage_stepper.js',
            'dental_lab/static/src/components/stage_stepper.xml',
            'dental_lab/static/src/components/stage_stepper.scss',
            'dental_lab/static/src/js/barcode_open_order.js',
        ],
    },
}
