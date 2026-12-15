'use strict';
'require view';
'require maofan.appearance as appearance';

return view.extend({
	render: function() { return appearance.render(); },
	handleSave: null,
	handleSaveApply: null,
	handleReset: null
});
