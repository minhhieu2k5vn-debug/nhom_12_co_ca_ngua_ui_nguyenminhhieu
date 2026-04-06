import { useEffect, useRef, useState } from "react";
import Board from "./Board";
import { createRoom } from "./Api";

// ====== HELPER FE ======
function calculateScores(board) {
    const scores = {};
    board.forEach(row => row.forEach(cell => {
        if (cell !== null) scores[cell] = (scores[cell] || 0) + 1;
    }));
    return scores;
}

function isBoardFull(board) {
    return board.every(row => row.every(cell => cell !== null));
}

function getWinner(scores) {
    const maxScore = Math.max(...Object.values(scores));
    const winners = Object.keys(scores).filter(p => scores[p] === maxScore);
    return winners.length === 1 ? Number(winners[0]) : winners.map(Number);
}

// ================= COMPONENT =================
export default function GameOnline() {
    const wsRef = useRef(null);
    const [room, setRoom] = useState(null);
    const [player, setPlayer] = useState(null);
    const [mode, setMode] = useState("");
    const [count, setCount] = useState("");
    const [roomIdInput, setRoomIdInput] = useState("");
    const [name, setName] = useState("");
    const [showEndGame, setShowEndGame] = useState(false);

    // ================= WS =================
    useEffect(() => {
        const ws = new WebSocket("ws://localhost:3001");

        ws.onmessage = (msg) => {
            const data = JSON.parse(msg.data);
            if (data.type === "error") return alert(data.message);

            const safeBoard = Array.from({ length: 8 }, (_, i) =>
                Array.from({ length: 8 }, (_, j) => data.board?.[i]?.[j] ?? null)
            );

            const scores = calculateScores(safeBoard);
            const winner = data.winner ?? (isBoardFull(safeBoard) ? getWinner(scores) : undefined);

            setRoom({
                ...data,
                board: safeBoard,
                players: (data.players || []).map(p => ({ ...p, score: scores[p.player] || 0 })),
                winner
            });

            if (data.player !== undefined) setPlayer(data.player);
            setShowEndGame(winner !== undefined);
        };

        wsRef.current = ws;
        return () => ws.close();
    }, []);

    const send = (data) => wsRef.current?.readyState === 1 && wsRef.current.send(JSON.stringify(data));

    // ================= CREATE / JOIN =================
    const handleCreate = async () => {
        if (!count || !name) return alert("Nhập tên + số người!");
        const res = await createRoom({ players: Number(count) });
        send({ type: "join", roomId: res.data.id, name });
    };

    const handleJoin = () => {
        if (!roomIdInput || !name) return alert("Nhập roomId + tên!");
        send({ type: "join", roomId: roomIdInput, name });
    };

    // ================= MOVE =================
    const handleMove = (x, y) => {
        if (!room?.started) return;
        if (player !== room.currentPlayer) return alert("❌ Chưa đến lượt!");
        if (room.board?.[x]?.[y] !== null) return alert("❌ Ô này đã có quân!");
        send({ type: "move", roomId: room.id, x, y, player });
    };

    // ================= RESTART =================
    const handleRestart = () => {
        setRoom(null);
        setPlayer(null);
        setMode("");
        setCount("");
        setRoomIdInput("");
        setName("");
        setShowEndGame(false);
    };

    // ================= UI =================
    if (!room) return (
        <div style={{ textAlign: "center" }}>
            <h2>🎮 Game</h2>
            {!mode && <>
                <button onClick={() => setMode("create")}>Tạo phòng</button>
                <button onClick={() => setMode("join")}>Vào phòng</button>
            </>}
            {mode === "create" && <>
                <input placeholder="Tên" value={name} onChange={e => setName(e.target.value)} />
                <select value={count} onChange={e => setCount(e.target.value)}>
                    <option value="">Chọn số người</option>
                    {[2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <button onClick={handleCreate}>Tạo</button>
            </>}
            {mode === "join" && <>
                <input placeholder="Tên" value={name} onChange={e => setName(e.target.value)} />
                <input placeholder="Room ID" value={roomIdInput} onChange={e => setRoomIdInput(e.target.value)} />
                <button onClick={handleJoin}>Join</button>
            </>}
        </div>
    );

    if (!room.started) return (
        <div style={{ textAlign: "center" }}>
            <h3>Room: {room.id}</h3>
            <h3>⏳ Đang chờ đủ người ({room.players.length}/{room.maxPlayers})</h3>
            {room.players.map(p => <div key={p.player}>{p.name} ({p.color}) - Điểm: {p.score || 0}</div>)}
        </div>
    );

    const total = room.players.length;
    const myIndex = room.players.findIndex(p => p.player === player);
    const getPosition = (index) => {
        const relative = (index - myIndex + total) % total;
        if (total === 2) return ["bottom-right","top-left"][relative];
        if (total === 3) return ["bottom-left","top-left","top-right"][relative];
        return ["bottom-left","top-left","top-right","bottom-right"][relative];
    };

    const PlayerBox = ({ p }) => {
        const isMe = p.player === player;
        const isTurn = p.player === room.currentPlayer;
        return (
            <div style={{
                padding:"10px 20px",
                borderRadius:"10px",
                border:isTurn?"3px solid red":"1px solid #ccc",
                background:isTurn?"#ffecec":"#f5f5f5",
                fontWeight:isTurn?"bold":"normal",
                boxShadow:isTurn?"0 0 10px red":"none",
                minWidth:120,
                textAlign:"center"
            }}>
                <div>{p.name}</div>
                <div style={{color:p.color}}>{p.color}</div>
                <div>Điểm: {p.score || 0}</div>
                {isMe && <div>👉 Bạn</div>}
                {isTurn && <div>🎯 Đang đi</div>}
            </div>
        );
    };

    return (
        <div style={{position:"relative", width:"100%", height:"100vh", display:"flex", justifyContent:"center", alignItems:"center"}}>
            <Board board={room.board} onClick={handleMove} currentPlayer={room.currentPlayer} />

            {room.players.map((p,i)=>{
                const pos=getPosition(i);
                const style={position:"absolute"};
                if(pos.includes("top")) style.top="20px";
                if(pos.includes("bottom")) style.bottom="20px";
                if(pos.includes("left")) style.left="20px";
                if(pos.includes("right")) style.right="20px";
                return <div key={`${p.player}-${i}`} style={style}><PlayerBox p={p} /></div>;
            })}

            {showEndGame && (
                <div style={{
                    position:"absolute", top:0, left:0, width:"100%", height:"100%",
                    backgroundColor:"rgba(0,0,0,0.85)", color:"#fff",
                    display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"center",
                    zIndex:9999
                }}>
                    <h1>🏆 Kết quả trận đấu</h1>
                    {Array.isArray(room.winner) ? <h2>🤝 Hòa!</h2> : <h2>🎉 Người thắng: {room.players.find(p=>p.player===room.winner)?.name}</h2>}
                    <div style={{marginTop:20, textAlign:"center"}}>
                        {room.players.sort((a,b)=>b.score-a.score).map(p=>(
                            <div key={p.player} style={{padding:"5px 10px", borderBottom:"1px solid #fff", minWidth:200}}>
                                {p.name} ({p.color}) - Điểm: {p.score || 0}
                            </div>
                        ))}
                    </div>
                    <button style={{marginTop:30, padding:"10px 20px"}} onClick={handleRestart}>🔄 Chơi lại</button>
                </div>
            )}
        </div>
    );
}