import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { STATUS_META } from '#lib/customers.js';
import { formatDate } from '#lib/format.js';
import { CUSTOMER_STATUSES, type Customer } from '#lib/types.js';
import CustomerCardList from './CustomerCardList.svelte';
import CustomerFilters from './CustomerFilters.svelte';
import CustomerSummary from './CustomerSummary.svelte';
import CustomerTable from './CustomerTable.svelte';
import StatusBadge from './StatusBadge.svelte';

const JUAN: Customer = {
	id: '9c1d2e31-4a5b-4c6d-8e7f-0a1b2c3d4e01',
	name: 'Juan Pérez',
	email: 'juan.perez@example.com',
	status: 'ACTIVE',
	created_at: '2026-11-28T10:15:42.123456Z'
};

const ANA: Customer = {
	id: '9c1d2e36-4a5b-4c6d-8e7f-0a1b2c3d4e06',
	name: 'Ana Gómez',
	email: 'ana.gomez@example.com',
	status: 'PENDING',
	created_at: '2026-11-20T16:08:21.678901Z'
};

describe('StatusBadge', () => {
	it.each(CUSTOMER_STATUSES)(
		'renders the %s badge with label, colors and a decorative dot',
		(status) => {
			const meta = STATUS_META[status];
			const { body } = render(StatusBadge, { props: { status } });

			expect(body).toContain(meta.label);
			expect(body).toContain(meta.badgeClass);
			expect(body).toContain(meta.dotClass);
			expect(body).toContain('aria-hidden="true"');
		}
	);
});

describe('CustomerSummary', () => {
	it('renders the four cards in order with the correct counts', () => {
		const customers: readonly Customer[] = [
			JUAN,
			ANA,
			{ ...ANA, id: '9c1d2e37-4a5b-4c6d-8e7f-0a1b2c3d4e07', email: 'carlos.ruiz@example.com' },
			{
				...ANA,
				id: '9c1d2e38-4a5b-4c6d-8e7f-0a1b2c3d4e08',
				email: 'b.hernandez@example.com',
				status: 'ACTIVE'
			},
			{
				...ANA,
				id: '9c1d2e39-4a5b-4c6d-8e7f-0a1b2c3d4e09',
				email: 'm.torres@example.com',
				status: 'BLOCKED'
			}
		];
		const { body } = render(CustomerSummary, { props: { customers } });

		expect(body).toContain('<dl');
		expect(body).toContain('aria-label="Resumen de clientes"');

		expect(body.indexOf('Total de clientes')).toBeLessThan(body.indexOf('Activos'));
		expect(body.indexOf('Activos')).toBeLessThan(body.indexOf('Pendientes'));
		expect(body.indexOf('Pendientes')).toBeLessThan(body.indexOf('Bloqueados'));

		expect(body).toContain('>5</dd>');
		expect(body).toContain('>2</dd>');
		expect(body).toContain('>1</dd>');
	});

	it('renders four zero cards for an empty list', () => {
		const { body } = render(CustomerSummary, { props: { customers: [] } });

		expect((body.match(/>0<\/dd>/g) ?? []).length).toBe(4);
	});
});

describe('CustomerFilters', () => {
	it('links labels to their controls and reflects the initial values', () => {
		const { body } = render(CustomerFilters, {
			props: { status: 'PENDING', query: 'ana' }
		});

		const searchFor = body.match(/for="([^"]*)-search"/)?.[1];
		const statusFor = body.match(/for="([^"]*)-status"/)?.[1];

		expect(searchFor).toBeTruthy();
		expect(statusFor).toBe(searchFor);
		expect(body).toContain(`id="${searchFor}-search"`);
		expect(body).toContain(`id="${statusFor}-status"`);
		expect(body).toContain('type="search"');
		expect(body).toContain('value="ana"');

		expect(body.indexOf('Todos')).toBeLessThan(body.indexOf('Activos'));
		expect(body.indexOf('Activos')).toBeLessThan(body.indexOf('Pendientes'));
		expect(body.indexOf('Pendientes')).toBeLessThan(body.indexOf('Bloqueados'));

		expect(body).toMatch(/value="PENDING"[^>]*selected/);
	});
});

describe('CustomerTable', () => {
	it('renders a semantic table with the customer rows', () => {
		const customers: readonly Customer[] = [JUAN, ANA];
		const { body } = render(CustomerTable, { props: { customers } });

		expect(body).toContain('<table');
		expect(body).toContain('Directorio de clientes');
		expect((body.match(/scope="col"/g) ?? []).length).toBe(3);
		expect((body.match(/scope="row"/g) ?? []).length).toBe(2);

		expect(body).toContain('JP');
		expect(body).toContain('AG');
		expect(body).toContain('Juan Pérez');
		expect(body).toContain('Ana Gómez');
		expect(body).toContain('juan.perez@example.com');
		expect(body).toContain('ana.gomez@example.com');

		for (const customer of customers) {
			expect(body).toContain(`datetime="${customer.created_at}"`);
			expect(body).toContain(formatDate(customer.created_at));
		}

		expect(body).toContain('aria-hidden="true"');
	});
});

describe('CustomerCardList', () => {
	it('renders a list of cards with name, email and registration date', () => {
		const customers: readonly Customer[] = [JUAN, ANA];
		const { body } = render(CustomerCardList, { props: { customers } });

		expect(body).toContain('<ul');
		expect((body.match(/<li/g) ?? []).length).toBe(2);

		expect(body).toContain('Juan Pérez');
		expect(body).toContain('Ana Gómez');
		expect(body).toContain('juan.perez@example.com');
		expect(body).toContain('ana.gomez@example.com');

		expect((body.match(/Fecha de registro/g) ?? []).length).toBe(2);

		for (const customer of customers) {
			expect(body).toContain(`datetime="${customer.created_at}"`);
			expect(body).toContain(formatDate(customer.created_at));
		}
	});
});
