import React from "react";

const COLORS = {
    1: "black",
    2: "white",
    3: "red",
    4: "blue"
};

export default function BoardOffline({ board = [], onClick, currentPlayer }) {
    if (!board || board.length === 0) return null;

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            {board.map((row, i) => (
                <div key={`row-${i}`} style={{ display: "flex" }}>
                    {row.map((cell, j) => (
                        <div
                            key={`cell-${i}-${j}`}
                            onClick={() => onClick(i, j)} // ✅ luôn cho click
                            style={{
                                width: 60,
                                height: 60,
                                background: "#2e7d32",
                                border: "1px solid black",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer"
                            }}
                        >
                            {cell !== 0 && ( // ✅ FIX: dùng 0 thay vì null
                                <div
                                    style={{
                                        width: 40,
                                        height: 40,
                                        borderRadius: "50%",
                                        background: COLORS[cell] || "gray",
                                        boxShadow:
                                            currentPlayer === cell
                                                ? "0 0 10px 3px yellow"
                                                : "none"
                                    }}
                                />
                            )}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}