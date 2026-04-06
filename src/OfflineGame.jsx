import { useState } from "react";
import BoardOffline from "./BoardOffline";

/// check game end and find winner
const calculateScore = (board, players) => {
    const score = {};

    for (let i = 1; i <= players; i++) {
        score[i] = 0;
    }

    for (let row of board) {
        for (let cell of row) {
            if (cell !== 0) score[cell]++;
        }
    }

    return score;
};

const isBoardFull = (board) => {
    return board.every(row => row.every(cell => cell !== 0));
};

const getWinner = (score) => {
    let max = -1;
    let winner = [];

    for (let p in score) {
        if (score[p] > max) {
            max = score[p];
            winner = [Number(p)]; // ✅ fix kiểu
        } else if (score[p] === max) {
            winner.push(Number(p)); // ✅ fix kiểu
        }
    }

    return winner;
};

// ✅ QUAN TRỌNG: directions
const directions = [
    [0,1],[1,0],[0,-1],[-1,0],
    [1,1],[1,-1],[-1,1],[-1,-1]
];

const initBoard = (players) => {
    const b = Array(8).fill().map(() => Array(8).fill(0));

    if (players === 2) {
        b[3][3] = 2;
        b[3][4] = 1;
        b[4][3] = 1;
        b[4][4] = 2;
    }

    if (players === 3) {
        b[3][3] = 1;
        b[3][4] = 2;
        b[4][3] = 3;
        b[4][4] = 1;

        b[2][3] = 2;
        b[5][4] = 3;
    }

    if (players === 4) {
        b[3][3] = 1;
        b[3][4] = 2;
        b[4][3] = 3;
        b[4][4] = 4;

        b[2][3] = 2;
        b[2][4] = 3;
        b[5][3] = 4;
        b[5][4] = 1;
    }

    return b;
};

export default function OfflineGame() {
    const playerInfo = {
        1: { name: "Đen", icon: "⚫" },
        2: { name: "Trắng", icon: "⚪" },
        3: { name: "Đỏ", icon: "🔴" },
        4: { name: "Xanh", icon: "🔵" }
    };

    // ✅ FIX: default = 0
    const [players, setPlayers] = useState(0);
    const [started, setStarted] = useState(false);

    const [board, setBoard] = useState([]);
    const [current, setCurrent] = useState(1);

    const score = board.length ? calculateScore(board, players) : {};
    const winners = Object.keys(score).length ? getWinner(score) : [];

    const startGame = () => {
        if (!players) {
            alert("Chọn số người!");
            return;
        }

        setBoard(initBoard(players));
        setStarted(true);
    };

    const isValid = (x, y) => {
        if (!board || board[x][y] !== 0) return false;

        for (let [dx, dy] of directions) {
            let i = x + dx, j = y + dy;
            let hasOpponent = false;

            while (i >= 0 && i < 8 && j >= 0 && j < 8) {
                if (board[i][j] !== 0 && board[i][j] !== current) {
                    hasOpponent = true;
                }
                else if (board[i][j] === current) {
                    if (hasOpponent) return true;
                    break;
                }
                else break;

                i += dx;
                j += dy;
            }
        }

        return false;
    };

    const flip = (newBoard, x, y) => {
        for (let [dx, dy] of directions) {
            let i = x + dx, j = y + dy;
            let temp = [];

            while (i >= 0 && i < 8 && j >= 0 && j < 8) {
                if (newBoard[i][j] !== 0 && newBoard[i][j] !== current) {
                    temp.push([i, j]);
                }
                else if (newBoard[i][j] === current) {
                    temp.forEach(([a, b]) => newBoard[a][b] = current);
                    break;
                }
                else break;

                i += dx;
                j += dy;
            }
        }
    };

    const handleMove = (x, y) => {
        if (!isValid(x, y)) {
            alert("Nước đi không hợp lệ!");
            return;
        }

        const newBoard = board.map(r => [...r]);

        newBoard[x][y] = current;
        flip(newBoard, x, y);

        setBoard(newBoard);

        // ✅ FIX: dùng prev tránh lỗi state
        setCurrent(prev => prev % players + 1);
    };

    // 🎯 chọn người
    if (!started) {
        return (
            <div style={{ textAlign:"center" }}>
                <h2>Chọn số người</h2>

                <select
                    value={players}
                    onChange={(e)=>setPlayers(parseInt(e.target.value))}
                >
                    <option value={0}>-- Chọn --</option>
                    <option value={2}>2 người</option>
                    <option value={3}>3 người</option>
                    <option value={4}>4 người</option>
                </select>

                <br /><br />

                <button disabled={!players} onClick={startGame}>
                    Bắt đầu
                </button>
            </div>
        );
    }

    return (
        <div style={{ textAlign:"center" }}>
            <div>
                {Object.keys(score).map((p) => (
                    <div
                        key={p}
                        style={{
                            fontWeight: winners.includes(Number(p)) ? "bold" : "normal",
                            color: winners.includes(Number(p)) ? "red" : "black"
                        }}
                    >
                        {playerInfo[p].icon} {playerInfo[p].name}: {score[p]}
                    </div>
                ))}
            </div>

            {isBoardFull(board) && (
                <div style={{ marginTop: 20 }}>
                    <h2>🏆 Kết quả</h2>

                    {winners.length === 1 ? (
                        <h3>
                            Người thắng: {playerInfo[winners[0]].icon}{" "}
                            {playerInfo[winners[0]].name}
                        </h3>
                    ) : (
                        <h3>🤝 Hòa</h3>
                    )}
                </div>
            )}

            <h2>
                🎯 Lượt: {playerInfo[current].icon} ({playerInfo[current].name})
            </h2>

            <BoardOffline
                board={board}
                onClick={handleMove}
                currentPlayer={current}
            />        </div>
    );
}