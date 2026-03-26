// Initialize Supabase
const supabase = supabase.createClient(
  "https://awzlkgujudewgegatnzb.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3emxrZ3VqdWRld2dlZ2F0bnpiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NzI0MTIsImV4cCI6MjA5MDA0ODQxMn0.LyGLhrflw6Zw3JMk0CkRXeti5yayBW3YIggjM18Oqb8"
);

// SIGN UP
async function signup() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { user, error } = await supabase.auth.signUp({ email, password });

  if (error) alert(error.message);
  else alert("Account created!");
}

// LOGIN
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { user, error } = await supabase.auth.signIn({ email, password });

  if (error) alert(error.message);
  else alert("Logged in!");
}

// UPLOAD POST
async function uploadPost() {
  const fileInput = document.getElementById("file");
  const caption = document.getElementById("caption").value;

  if (!fileInput.files[0]) {
    alert("Select an image!");
    return;
  }

  const file = fileInput.files[0];
  const filename = Date.now() + "_" + file.name;

  // Upload image to storage
  const { data, error } = await supabase.storage
    .from("posts")
    .upload(filename, file);

  if (error) {
    alert(error.message);
    return;
  }

  const imageUrl =
    supabase.storage.from("posts").getPublicUrl(filename).publicURL;

  // Save post in DB
  await supabase.from("posts").insert([
    {
      image_url: imageUrl,
      caption,
      likes: 0,
      created_at: new Date().toISOString()
    }
  ]);
}

// LOAD FEED
async function loadFeed() {
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  document.getElementById("feed").innerHTML = "";

  data.forEach(post => {
    document.getElementById("feed").innerHTML += `
      <div class="post">
        <img src="${post.image_url}">
        <p>${post.caption}</p>
        <button onclick="likePost(${post.id}, ${post.likes})">❤️ ${post.likes}</button>
      </div>
    `;
  });
}

// LIKE POST
async function likePost(id, currentLikes) {
  await supabase
    .from("posts")
    .update({ likes: currentLikes + 1 })
    .eq("id", id);

  loadFeed();
}

// Run feed on load
loadFeed();

// Realtime updates (optional)
supabase
  .from("posts")
  .on("INSERT", loadFeed)
  .on("UPDATE", loadFeed)
  .subscribe();