async function testPost() {
  try {
    const res = await fetch("http://localhost:5050/api/Auth/registro?senha=senha123", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Node Teste",
        email: "node500@v.com",
        telefone: "11999999999"
      })
    });
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Body:", text);
  } catch(e) {
    console.log("Erro de rede:", e.message);
  }
}

testPost();
