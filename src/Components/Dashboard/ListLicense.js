import React, { useMemo, useState } from 'react';
import DashboardLayout from './DashboardLayout';

const ListCustomer = () => {
    const [filters, setFilters] = useState({
        searchText: '',
        deploymentType: 'All',
        assignedProducts: 'All',
        supportType: 'All',
        tier: 'All',
        saleType: 'All',
        accountStatus: 'Open',
        ticketingSolution: 'All',
        temp: 'All',
        searchLimit: '100',
    });

    const [submittedFilters, setSubmittedFilters] = useState(null);

    const customers = useMemo(
        () => [
            {
                id: '1',
                customer: 'ednc2016 ADFS customer (adfsqaednc2016)',
                description: 'No Description (abryce)',
                salesforceId: 'N/A',
                type: 'Internal',
                products: ['ENTERPRISE', 'Email Continuity', 'Email Security (8)', 'TAP'],
                supportContract: 'None',
                supportZone: 'AMER',
                tier: '3',
                sale: 'Direct',
                salesContact: 'PCSC',
                ticketing: '0 / 0',
                status: 'Open',
            },
            {
                id: '2',
                customer: 'ankitatest (ankitatest)',
                description: '',
                salesforceId: 'N/A',
                type: 'Internal',
                products: ['ENTERPRISE', 'Email Security (4)', 'TAP', 'Attachment Defense', 'URL Defense'],
                supportContract: 'None',
                supportZone: 'APAC',
                tier: '3',
                sale: 'Direct',
                salesContact: 'PCSC',
                ticketing: '0 / 0',
                status: 'Open',
            },
        ],
        []
    );

    const results = useMemo(() => {
        const q = (submittedFilters?.searchText ?? '').trim().toLowerCase();
        if (!q) return customers;
        return customers.filter((c) =>
            [c.customer, c.description, c.salesforceId].some((v) => (v || '').toLowerCase().includes(q))
        );
    }, [customers, submittedFilters]);

    const handleChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSubmittedFilters(filters);
    };

    const searchSummary = submittedFilters?.searchText
        ? `100 Customers found by searching for "${submittedFilters.searchText}" in: Customer Name, Description, Salesforce ID, UCID, PS/SE Contact, Auto-CC and Product details`
        : '100 Customers found';

    return (
        <DashboardLayout pageTitle="Customer Accounts">
            <div className="customer-accounts">
                <div className="customer-search-panel">
                    <div className="customer-search-title">Search Customer Accounts</div>
                    <form onSubmit={handleSearch} className="customer-search-form">
                        <div className="customer-search-grid">
                            <div className="customer-search-field">
                                <label>Search Text</label>
                                <input
                                    type="text"
                                    value={filters.searchText}
                                    onChange={(e) => handleChange('searchText', e.target.value)}
                                />
                            </div>
                            <div className="customer-search-field">
                                <label>Deployment Type</label>
                                <select
                                    value={filters.deploymentType}
                                    onChange={(e) => handleChange('deploymentType', e.target.value)}
                                >
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Assigned Products</label>
                                <select
                                    value={filters.assignedProducts}
                                    onChange={(e) => handleChange('assignedProducts', e.target.value)}
                                >
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Support Type</label>
                                <select value={filters.supportType} onChange={(e) => handleChange('supportType', e.target.value)}>
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Tier</label>
                                <select value={filters.tier} onChange={(e) => handleChange('tier', e.target.value)}>
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Sale Type</label>
                                <select value={filters.saleType} onChange={(e) => handleChange('saleType', e.target.value)}>
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Account Status</label>
                                <select
                                    value={filters.accountStatus}
                                    onChange={(e) => handleChange('accountStatus', e.target.value)}
                                >
                                    <option>Open</option>
                                    <option>Closed</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Ticketing Solution</label>
                                <select
                                    value={filters.ticketingSolution}
                                    onChange={(e) => handleChange('ticketingSolution', e.target.value)}
                                >
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Temp</label>
                                <select value={filters.temp} onChange={(e) => handleChange('temp', e.target.value)}>
                                    <option>All</option>
                                </select>
                            </div>
                            <div className="customer-search-field">
                                <label>Search Limit</label>
                                <select
                                    value={filters.searchLimit}
                                    onChange={(e) => handleChange('searchLimit', e.target.value)}
                                >
                                    <option value="100">100</option>
                                    <option value="250">250</option>
                                    <option value="500">500</option>
                                </select>
                            </div>
                            <div className="customer-search-actions">
                                <button type="submit" className="customer-search-btn">
                                    Search
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                <div className="customer-search-summary">
                    <div>{searchSummary}</div>
                    <div className="customer-search-note">
                        NOTE: Salesforce Account IDs are case-sensitive, but this search is case insensitive; if you get multiple
                        results searching for Salesforce IDs, review each one.
                    </div>
                </div>

                <div className="customer-results">
                    <table className="customer-results-table">
                        <thead>
                            <tr>
                                <th className="col-customer">Customer</th>
                                <th className="col-sfid">Salesforce ID</th>
                                <th className="col-type">Type</th>
                                <th className="col-products">Products</th>
                                <th className="col-support">Support Contract</th>
                                <th className="col-zone">Support Zone</th>
                                <th className="col-tier">Tier</th>
                                <th className="col-sale">Sale</th>
                                <th className="col-contact">Sales Contact</th>
                                <th className="col-ticketing">Ticketing</th>
                                <th className="col-status">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((c) => (
                                <tr key={c.id}>
                                    <td>
                                        <div className="customer-name">{c.customer}</div>
                                        {c.description ? <div className="customer-desc">{c.description}</div> : null}
                                    </td>
                                    <td>{c.salesforceId}</td>
                                    <td>{c.type}</td>
                                    <td>
                                        <ul className="customer-products">
                                            {c.products.map((p) => (
                                                <li key={p}>{p}</li>
                                            ))}
                                        </ul>
                                    </td>
                                    <td>{c.supportContract}</td>
                                    <td>{c.supportZone}</td>
                                    <td>{c.tier}</td>
                                    <td>{c.sale}</td>
                                    <td>{c.salesContact}</td>
                                    <td>{c.ticketing}</td>
                                    <td>
                                        <span className="customer-status">{c.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default ListCustomer;
