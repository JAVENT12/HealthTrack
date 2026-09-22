/* Patient records and encounter history UI. */
(function () {
	'use strict';

	const patientsEndpoint = '/api/patients';
	const encountersEndpoint = '/api/encounters';

	const escapeHtml = (value) => String(value == null ? '' : value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#039;');

	async function request(url, options) {
		const response = await fetch(url, {
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			...options
		});
		const body = await response.json().catch(() => ({}));
		if (!response.ok) throw new Error(body.message || body.error || `Request failed (${response.status})`);
		return body;
	}

	function items(body) {
		return Array.isArray(body) ? body : (body.patients || body.encounters || body.data || []);
	}

	function showError(error) {
		const element = document.querySelector('[data-records-error], #records-error, .records-error');
		if (element) element.textContent = error.message || 'Unable to complete request.';
	}

	function renderRows(target, rows, columns) {
		if (!target) return;
		target.innerHTML = rows.length
			? rows.map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(row[column])}</td>`).join('')}</tr>`).join('')
			: '<tr><td colspan="99">No records found.</td></tr>';
	}

	async function loadPatients() {
		const result = items(await request(patientsEndpoint));
		const target = document.querySelector('[data-patients], #patients-list, #patient-records');
		renderRows(target, result, ['id', 'firstName', 'lastName', 'dateOfBirth', 'email', 'phone']);
		return result;
	}

	async function loadEncounters(patientId) {
		const url = patientId
			? `${encountersEndpoint}?patientId=${encodeURIComponent(patientId)}`
			: encountersEndpoint;
		const result = items(await request(url));
		const target = document.querySelector('[data-encounters], #encounters-list, #encounter-history');
		renderRows(target, result, ['id', 'patientId', 'date', 'type', 'provider', 'diagnosis', 'notes']);
		return result;
	}

	async function submitForm(event) {
		event.preventDefault();
		const form = event.currentTarget;
		const endpoint = form.dataset.endpoint ||
			(form.matches('[data-encounter-form], #encounter-form') ? encountersEndpoint : patientsEndpoint);
		const submit = form.querySelector('[type="submit"]');
		if (submit) submit.disabled = true;
		try {
			const data = Object.fromEntries(new FormData(form).entries());
			await request(endpoint, { method: 'POST', body: JSON.stringify(data) });
			form.reset();
			if (endpoint === encountersEndpoint) await loadEncounters(data.patientId);
			else await loadPatients();
		} catch (error) {
			showError(error);
		} finally {
			if (submit) submit.disabled = false;
		}
	}

	document.addEventListener('DOMContentLoaded', () => {
		document.querySelectorAll('form[data-record-form], #patient-form, #encounter-form')
			.forEach((form) => form.addEventListener('submit', submitForm));
		document.querySelectorAll('[data-load-patients], #load-patients').forEach((button) =>
			button.addEventListener('click', () => loadPatients().catch(showError)));
		document.querySelectorAll('[data-load-encounters], #load-encounters').forEach((button) =>
			button.addEventListener('click', () => loadEncounters(button.dataset.patientId).catch(showError)));
		loadPatients().catch(showError);
		loadEncounters().catch(showError);
	});
})();
