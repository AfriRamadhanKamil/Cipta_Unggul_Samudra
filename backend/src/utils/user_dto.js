function toSafeUserDto(user) {
  if (!user) return null;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

module.exports = { toSafeUserDto };
