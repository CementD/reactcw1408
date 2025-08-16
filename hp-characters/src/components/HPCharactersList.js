import { useState, useEffect } from "react";
import "./HPCharactersList.css";

export default function HPCharactersList() {
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortType, setSortType] = useState("A-Z-Name");
    const [searchField, setSearchField] = useState("name");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const ctrl = new AbortController();
        const loadCharacters = async () => {
            try {
                setLoading(true);
                const res = await fetch("https://hp-api.onrender.com/api/characters", { signal: ctrl.signal });
                if (!res.ok) {
                    throw new Error("Failed to fetch");
                }
                const data = await res.json();
                setCharacters(data);
            } 
            catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error);
                }
            } finally {
                setLoading(false);
            }
        };

        loadCharacters();
        return () => ctrl.abort();
    }, []);

    function parseHPDate(dateStr) {
        if (!dateStr) return null;
        const [day, month, year] = dateStr.split("-").map(Number);
        if (!day || !month || !year) return null;
        return new Date(year, month - 1, day);
    }

    const sortedCharacters = [...characters];
    if (sortType === "A-Z-Name") {
        sortedCharacters.sort((a, b) => a.name.localeCompare(b.name));
    } 
    else if (sortType === "Z-A-Name") {
        sortedCharacters.sort((a, b) => b.name.localeCompare(a.name));
    } 
    else if (sortType === "Youngest") {
        sortedCharacters.sort((a, b) => {
            const dateA = parseHPDate(a.dateOfBirth);
            const dateB = parseHPDate(b.dateOfBirth);
            if (!dateA) return 1;
            if (!dateB) return -1;
            return dateB - dateA;
        });
    } 
    else if (sortType === "Oldest") {
        sortedCharacters.sort((a, b) => {
            const dateA = parseHPDate(a.dateOfBirth);
            const dateB = parseHPDate(b.dateOfBirth);
            if (!dateA) return 1;
            if (!dateB) return -1;
            return dateA - dateB;
        });
    }

    const filteredCharacters = sortedCharacters.filter((char) => {
        const term = searchTerm.toLowerCase();
        if (!term) return true;

        if (searchField === "name") {
            return char.name.toLowerCase().includes(term) ||
                (char.alternate_names && char.alternate_names.join(" ").toLowerCase().includes(term));
        }
        if (searchField === "house") {
            return char.house?.toLowerCase().includes(term);
        }
        if (searchField === "birth-date") {
            return char.dateOfBirth?.toLowerCase().includes(term);
        }
        if (searchField === "patronus") {
            return char.patronus?.toLowerCase().includes(term);
        }
        if (searchField === "film-actor") {
            return char.actor?.toLowerCase().includes(term);
        }
        return true;
    });

    return (
        <>
            <div className="top-bar">
                <h2>Harry Potter Characters:</h2>
                <div className="filter">
                    <label>Sort: </label>
                    <select value={sortType} onChange={e => setSortType(e.target.value)}>
                        <option value="A-Z-Name">Name (A-Z)</option>
                        <option value="Z-A-Name">Name (Z-A)</option>
                        <option value="Youngest">Youngest</option>
                        <option value="Oldest">Oldest</option>
                    </select>

                    <label>Search by:</label>
                    <select value={searchField} onChange={e => setSearchField(e.target.value)}>
                        <option value="name">Name</option>
                        <option value="house">House</option>
                        <option value="birth-date">Birth Date</option>
                        <option value="patronus">Patronus</option>
                        <option value="film-actor">Film Actor</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="character-container">
                {loading ? (
                    <p style={{ color: "white" }}>Loading...</p>
                ) : filteredCharacters.length > 0 ? (
                    filteredCharacters.map(c => (
                        <div key={c.name + c.actor} className="character-card">
                            {c.image ? (
                                <img src={c.image} alt={c.name} />
                            ) : (
                                <p>No photo</p>
                            )}
                            <h2>{c.name}</h2>
                            {c.alternate_names?.length > 0 && (
                                <em><i>{c.alternate_names.join(", ")}</i></em>
                            )}
                            <p><strong>Gender:</strong> {c.gender}</p>
                            <p><strong>House:</strong> {c.house || "unknown"}</p>
                            <p><strong>Birth date:</strong> {c.dateOfBirth || "unknown"}</p>
                            <p><strong>Ancestry:</strong> {c.ancestry || "unknown"}</p>
                            <p><strong>Patronus:</strong> {c.patronus || "unknown"}</p>
                            <p><strong>Film actor:</strong> {c.actor || "unknown"}</p>
                            <p><strong>{c.alive ? "Alive" : "Dead"}</strong></p>
                        </div>
                    ))
                ) : (
                    <p>No characters found</p>
                )}
            </div>
        </>
    );
}
