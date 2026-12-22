function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    bio: user.bio || "",
    teach: user.teach || [],
    learn: user.learn || [],
    createdAt: user.createdAt
  };
}

module.exports = publicUser;