frappe.ui.form.on('*', {
    setup: function(frm) {
        apply_project_filter(frm);
    },
    onload: function(frm) {
        console.log(frm.doctype);
        console.log("========onload1==========")
        setTimeout(() => {
            apply_project_filter(frm);
            console.log("========onload2==========")
            }, 4000
        );
    }
});
console.log("========northcorp==========")

// Profit and Loss Statement: ERPNext only offers projects whose Company equals the
// selected company. Also offer projects with no Company set, as they carry entries too.
function northcorp_extend_pl_project_filter() {
    const settings = (frappe.query_reports || {})["Profit and Loss Statement"];
    const project = ((settings && settings.filters) || []).find(df => df.fieldname === "project");
    if (!project) return;

    project.get_data = function(txt) {
        const company = frappe.query_report.get_filter_value("company");
        const filters = company ? { company: ["in", [company, ""]] } : {};
        return frappe.db.get_link_options("Project", txt, filters, 500);
    };
}

// Report settings load on first open, so patch them once they are ready.
// frappe's report bundle is loaded before this file.
if (frappe.views && frappe.views.QueryReport) {
    const get_report_settings = frappe.views.QueryReport.prototype.get_report_settings;
    frappe.views.QueryReport.prototype.get_report_settings = function() {
        return Promise.resolve(get_report_settings.apply(this, arguments)).then(result => {
            northcorp_extend_pl_project_filter();
            return result;
        });
    };
}

function apply_project_filter(frm) {

    // ---- Main DocType ----
    if (frm.fields_dict.project) {
        frm.set_query("project", function() {
            return {
                filters: {
                }
            };
        });
    }

    // ---- Child Tables ----
    (frm.meta.fields || []).forEach(df => {
        if (df.fieldtype === "Table" && frm.fields_dict[df.fieldname]) {

            let grid = frm.fields_dict[df.fieldname].grid;

            if (grid && grid.get_field("project")) {
                grid.get_field("project").get_query = function(doc, cdt, cdn) {
                    return {
                        filters: {
                        }
                    };
                };
            }
        }
    });
}