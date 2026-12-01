import type { Customer, CustomerStatus, StatusFilter } from '#lib/types.js';

export interface StatusMeta {
	readonly label: string;
	readonly badgeClass: string;
}

export const STATUS_META: Readonly<Record<CustomerStatus, StatusMeta>> = {
	ACTIVE: { label: 'Activo', badgeClass: 'bg-green-100 text-green-800' },
	PENDING: { label: 'Pendiente', badgeClass: 'bg-amber-100 text-amber-900' },
	BLOCKED: { label: 'Bloqueado', badgeClass: 'bg-red-100 text-red-800' }
};

export const FILTER_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
	{ value: 'ALL', label: 'Todos' },
	{ value: 'ACTIVE', label: 'Activos' },
	{ value: 'PENDING', label: 'Pendientes' },
	{ value: 'BLOCKED', label: 'Bloqueados' }
];

/**
 * Filters customers by status (UI-2) and free-text query (UI-1).
 * Pure: never mutates `customers` and preserves the input order.
 */
export function filterCustomers(
	customers: readonly Customer[],
	status: StatusFilter,
	query: string
): Customer[] {
	const q = query.trim().toLowerCase();

	return customers.filter((customer) => {
		const matchesStatus = status === 'ALL' || customer.status === status;
		const matchesQuery =
			q === '' ||
			customer.name.toLowerCase().includes(q) ||
			customer.email.toLowerCase().includes(q);

		return matchesStatus && matchesQuery;
	});
}
