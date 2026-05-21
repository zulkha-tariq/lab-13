export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // FRONTEND
    if (url.pathname === "/") {
      return new Response(`
<!DOCTYPE html>
<html>
<head>
  <title>Zulkha App</title>

  <style>
    body{
      font-family: Arial;
      padding:40px;
      background:#f4f4f4;
    }

    input{
      display:block;
      margin-bottom:10px;
      padding:10px;
      width:300px;
    }

    button{
      padding:10px 20px;
      cursor:pointer;
    }

    .card{
      background:white;
      padding:15px;
      margin-top:10px;
      border-radius:10px;
    }
  </style>
</head>

<body>

<h1>Zulkha User System</h1>

<input type="text" id="name" placeholder="Enter Name">
<input type="email" id="email" placeholder="Enter Email">

<button onclick="saveUser()">Save User</button>
<button onclick="loadUsers()">Load Users</button>

<div id="users"></div>

<script>

async function saveUser() {

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;

  await fetch("/api/users", {
    method:"POST",
    headers:{
      "Content-Type":"application/json"
    },
    body: JSON.stringify({
      name,
      email
    })
  });

  loadUsers();
}

async function loadUsers(){

  const response = await fetch("/api/users");

  const users = await response.json();

  const usersDiv = document.getElementById("users");

  usersDiv.innerHTML = "";

  users.forEach(user => {

    usersDiv.innerHTML += \`
      <div class="card">
        <h3>\${user.name}</h3>
        <p>\${user.email}</p>
      </div>
    \`;

  });

}

loadUsers();

</script>

</body>
</html>
      `, {
        headers: {
          "content-type": "text/html"
        }
      });
    }

    // GET USERS
    if (url.pathname === "/api/users" && request.method === "GET") {

      const { results } = await env.DB.prepare(
        "SELECT * FROM users ORDER BY id DESC"
      ).all();

      return Response.json(results);
    }

    // ADD USER
    if (url.pathname === "/api/users" && request.method === "POST") {

      const body = await request.json();

      await env.DB.prepare(
        "INSERT INTO users (name,email) VALUES (?,?)"
      )
      .bind(body.name, body.email)
      .run();

      return Response.json({
        success:true
      });
    }

    return new Response("Not Found", {
      status:404
    });
  }
}