import React, { useEffect, useRef, useState } from 'react';
import DashboardLayout from './DashboardLayout';

const NewCustomer = () => {
    const [cityValue, setCityValue] = useState('');
    const [districtValue, setDistrictValue] = useState('');
    const [stateValue, setStateValue] = useState('');
    const [pinCodeValue, setPinCodeValue] = useState('');
    const [countryValue] = useState('India');
    const [citySuggestions, setCitySuggestions] = useState([]);
    const [districtSuggestions, setDistrictSuggestions] = useState([]);
    const [stateSuggestions, setStateSuggestions] = useState([]);
    const [isCityOpen, setIsCityOpen] = useState(false);
    const [isDistrictOpen, setIsDistrictOpen] = useState(false);
    const [isStateOpen, setIsStateOpen] = useState(false);

    const cityDebounceTimerRef = useRef(null);
    const districtDebounceTimerRef = useRef(null);
    const stateDebounceTimerRef = useRef(null);
    const pinCodeDebounceTimerRef = useRef(null);
    const cityAbortRef = useRef(null);
    const districtAbortRef = useRef(null);
    const stateAbortRef = useRef(null);
    const pinCodeAbortRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
    };

    useEffect(() => {
        return () => {
            if (cityDebounceTimerRef.current) clearTimeout(cityDebounceTimerRef.current);
            if (districtDebounceTimerRef.current) clearTimeout(districtDebounceTimerRef.current);
            if (stateDebounceTimerRef.current) clearTimeout(stateDebounceTimerRef.current);
            if (pinCodeDebounceTimerRef.current) clearTimeout(pinCodeDebounceTimerRef.current);
            if (cityAbortRef.current) cityAbortRef.current.abort();
            if (districtAbortRef.current) districtAbortRef.current.abort();
            if (stateAbortRef.current) stateAbortRef.current.abort();
            if (pinCodeAbortRef.current) pinCodeAbortRef.current.abort();
        };
    }, []);

    const fetchPhotonSuggestions = async ({ query, osmTag, setSuggestions, abortRef }) => {
        const trimmed = query.trim();
        if (trimmed.length < 2) {
            setSuggestions([]);
            return;
        }

        if (abortRef.current) abortRef.current.abort();
        const controller = new AbortController();
        abortRef.current = controller;

        const url = new URL('https://photon.komoot.io/api/');
        url.searchParams.set('q', trimmed);
        url.searchParams.set('limit', '7');
        if (osmTag) url.searchParams.set('osm_tag', osmTag);

        try {
            const res = await fetch(url.toString(), { signal: controller.signal });
            if (!res.ok) {
                setSuggestions([]);
                return;
            }

            const data = await res.json();
            const features = Array.isArray(data?.features) ? data.features : [];

            const options = features
                .map((f) => {
                    const p = f?.properties || {};
                    if (p.countrycode && p.countrycode.toUpperCase() !== 'IN') return null;

                    const name = p.name;
                    const state = p.state;
                    const country = p.country;
                    const parts = [name, state, country].filter(Boolean);
                    return parts.join(', ');
                })
                .filter(Boolean);

            setSuggestions(Array.from(new Set(options)));
        } catch (err) {
            if (err?.name === 'AbortError') return;
            setSuggestions([]);
        }
    };

    const closeDropdown = (setter) => {
        setTimeout(() => setter(false), 150);
    };

    const fetchPinCodeDetails = async ({ pin }) => {
        const trimmed = pin.trim();
        if (!/^[0-9]{6}$/.test(trimmed)) return;

        if (pinCodeAbortRef.current) pinCodeAbortRef.current.abort();
        const controller = new AbortController();
        pinCodeAbortRef.current = controller;

        try {
            const res = await fetch(`https://api.postalpincode.in/pincode/${trimmed}`, {
                signal: controller.signal,
            });

            if (!res.ok) return;
            const data = await res.json();
            const first = Array.isArray(data) ? data[0] : null;
            const offices = Array.isArray(first?.PostOffice) ? first.PostOffice : [];
            if (offices.length === 0) return;

            const mostFrequent = (values) => {
                const map = new Map();
                for (const v of values) {
                    const trimmedValue = String(v || '').trim();
                    if (!trimmedValue) continue;
                    map.set(trimmedValue, (map.get(trimmedValue) || 0) + 1);
                }
                let best = '';
                let bestCount = 0;
                for (const [k, count] of map.entries()) {
                    if (count > bestCount) {
                        best = k;
                        bestCount = count;
                    }
                }
                return best;
            };

            const districtCandidates = offices.map((o) => o?.District).filter(Boolean);
            const district = mostFrequent(districtCandidates);

            const blockCandidates = offices
                .map((o) => o?.Block)
                .filter((v) => v && (!district || String(v).trim() !== district));

            const nameCandidates = offices
                .map((o) => o?.Name)
                .filter((v) => v && (!district || String(v).trim() !== district));

            const nextCity = mostFrequent(blockCandidates) || mostFrequent(nameCandidates) || '';
            const nextDistrict = district || '';
            const nextState = mostFrequent(offices.map((o) => o?.State)) || '';

            if (nextCity) setCityValue(nextCity);
            if (nextDistrict) setDistrictValue(nextDistrict);
            if (nextState) setStateValue(nextState);
        } catch (err) {
            if (err?.name === 'AbortError') return;
        }
    };

    return (
        <DashboardLayout pageTitle="Add Customer">
            
                    <form onSubmit={handleSubmit} className="customer-form">
                        <div className="form-section">
                            <div className="section-header">
                                <span className="section-icon">📋</span>
                                <h2>Details for a New Customer</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>CRM Customer Name:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Customer Real Name:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>School code</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>School Type</label>
                                    <input type="text" />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <div className="section-header orange">
                                <span className="section-icon">📞</span>
                                <h2>School Contact Information</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Mobile Number 1:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Mobile Number 2:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Landline Number:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Official Email:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Website</label>
                                    <input type="text" />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <div className="section-header orange">
                                <span className="section-icon">📝</span>
                                <h2>School Address Information</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field full-width">
                                    <label>Customer Address Line:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>PinCode:</label>
                                    <input
                                        type="text"
                                        value={pinCodeValue}
                                        onChange={(e) => {
                                            const next = e.target.value;
                                            setPinCodeValue(next);

                                            if (!/^[0-9]{0,6}$/.test(next)) return;
                                            if (pinCodeDebounceTimerRef.current) {
                                                clearTimeout(pinCodeDebounceTimerRef.current);
                                            }

                                            pinCodeDebounceTimerRef.current = setTimeout(() => {
                                                fetchPinCodeDetails({ pin: next });
                                            }, 350);
                                        }}
                                    />
                                </div>
                                <div className="form-field">
                                    <label>District Name:</label>
                                    <div className="autocomplete">
                                        <input
                                            type="text"
                                            value={districtValue}
                                            onFocus={() => {
                                                if (districtSuggestions.length > 0) setIsDistrictOpen(true);
                                            }}
                                            onBlur={() => closeDropdown(setIsDistrictOpen)}
                                            onChange={(e) => {
                                                const next = e.target.value;
                                                setDistrictValue(next);
                                                setIsDistrictOpen(true);
                                                if (districtDebounceTimerRef.current) {
                                                    clearTimeout(districtDebounceTimerRef.current);
                                                }
                                                districtDebounceTimerRef.current = setTimeout(() => {
                                                    fetchPhotonSuggestions({
                                                        query: next,
                                                        osmTag: 'place:county',
                                                        setSuggestions: setDistrictSuggestions,
                                                        abortRef: districtAbortRef,
                                                    });
                                                }, 300);
                                            }}
                                        />
                                        {isDistrictOpen && districtSuggestions.length > 0 && (
                                            <div className="autocomplete-menu">
                                                {districtSuggestions.map((s) => (
                                                    <button
                                                        type="button"
                                                        key={s}
                                                        className="autocomplete-item"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault();
                                                            setDistrictValue(s);
                                                            setIsDistrictOpen(false);
                                                        }}
                                                    >
                                                        {s}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="form-field">
                                    <label>City Name:</label>
                                    <div className="autocomplete">
                                        <input
                                            type="text"
                                            value={cityValue}
                                            onFocus={() => {
                                                if (citySuggestions.length > 0) setIsCityOpen(true);
                                            }}
                                            onBlur={() => closeDropdown(setIsCityOpen)}
                                            onChange={(e) => {
                                                const next = e.target.value;
                                                setCityValue(next);
                                                setIsCityOpen(true);
                                                if (cityDebounceTimerRef.current) {
                                                    clearTimeout(cityDebounceTimerRef.current);
                                                }
                                                cityDebounceTimerRef.current = setTimeout(() => {
                                                    fetchPhotonSuggestions({
                                                        query: next,
                                                        osmTag: 'place:city',
                                                        setSuggestions: setCitySuggestions,
                                                        abortRef: cityAbortRef,
                                                    });
                                                }, 300);
                                            }}
                                        />
                                        {isCityOpen && citySuggestions.length > 0 && (
                                            <div className="autocomplete-menu">
                                                {citySuggestions.map((s) => (
                                                    <button
                                                        type="button"
                                                        key={s}
                                                        className="autocomplete-item"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault();
                                                            setCityValue(s);
                                                            setIsCityOpen(false);
                                                        }}
                                                    >
                                                        {s}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>State:</label>
                                    <div className="autocomplete">
                                        <input
                                            type="text"
                                            value={stateValue}
                                            onFocus={() => {
                                                if (stateSuggestions.length > 0) setIsStateOpen(true);
                                            }}
                                            onBlur={() => closeDropdown(setIsStateOpen)}
                                            onChange={(e) => {
                                                const next = e.target.value;
                                                setStateValue(next);
                                                setIsStateOpen(true);
                                                if (stateDebounceTimerRef.current) {
                                                    clearTimeout(stateDebounceTimerRef.current);
                                                }
                                                stateDebounceTimerRef.current = setTimeout(() => {
                                                    fetchPhotonSuggestions({
                                                        query: next,
                                                        osmTag: 'place:state',
                                                        setSuggestions: setStateSuggestions,
                                                        abortRef: stateAbortRef,
                                                    });
                                                }, 300);
                                            }}
                                        />
                                        {isStateOpen && stateSuggestions.length > 0 && (
                                            <div className="autocomplete-menu">
                                                {stateSuggestions.map((s) => (
                                                    <button
                                                        type="button"
                                                        key={s}
                                                        className="autocomplete-item"
                                                        onMouseDown={(e) => {
                                                            e.preventDefault();
                                                            setStateValue(s);
                                                            setIsStateOpen(false);
                                                        }}
                                                    >
                                                        {s}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="form-field">
                                    <label>Country:</label>
                                    <input type="text" value={countryValue} readOnly />
                                </div>
                            </div>
                        </div>

                         <div className="form-section">
                            <div className="section-header orange">
                                <span className="section-icon">📝</span>
                                <h2>School registration and legal details</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Affiliation Board Name:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Affiliation Number:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Registration Number:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>GST Number:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>PAN Number:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Year of Establishment:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Trust / Society / Company:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Trust Registration Number:</label>
                                    <input type="text" />
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <div className="section-header blue">
                                <span className="section-icon">🔒</span>
                                <h2>Admin and Support Information</h2>
                            </div>
                                  <div className="form-row">
                                 <div className="form-header">
                                    <label>AdminUser Details</label>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Admin Name:</label>
                                     <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Admin Email:</label>
                                    <input type="text" />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-field">
                                    <label>Admin Phone Number:</label>
                                     <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Admin Role:</label>
                                    <input type="text" />
                                </div>
                            </div>
                              <div className="form-row">
                                 <div className="form-header">
                                    <label>Support User Details</label>
                                </div>
                            </div>

                             <div className="form-row">
                                 <div className="form-field">
                                    <label>Support User ID:</label>
                                    <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Support User Name:</label>
                                     <input type="text" />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-field">
                                    <label>Support User Phone Number:</label>
                                     <input type="text" />
                                </div>
                                <div className="form-field">
                                    <label>Support User Email:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            
                        </div>

                       

                        <div className="form-section">
                            <div className="section-header orange">
                                <span className="section-icon">📝</span>
                                <h2>Internal Notes & Domains</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field full-width">
                                    <label>Vendor/Notes:</label>
                                    <textarea rows="3"></textarea>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field full-width">
                                    <label>Installation Notes:</label>
                                    <textarea rows="3"></textarea>
                                </div>
                            </div>
                        </div>

                        <div className="form-section">
                            <div className="section-header orange">
                                <span className="section-icon">⚙️</span>
                                <h2>CTS Account Settings and Information</h2>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Version:</label>
                                    <select>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Deployment Level:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field">
                                    <label>Access Control:</label>
                                    <input type="text" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-field full-width">
                                    <label>Explicit Exceptions:</label>
                                    <textarea rows="2" placeholder="Sample information: smtp1.test.com, smtp2.test.com NOTE: Whitelisted exceptions do not use regular expression, so do not use that syntax."></textarea>
                                </div>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="submit-button">Add New Customer</button>
                        </div>
                    </form>
        </DashboardLayout>
    );
};

export default NewCustomer;
