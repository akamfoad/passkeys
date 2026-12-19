import bcrypt from "bcryptjs";

export const encryptPassword = (password: string) => {
  return bcrypt.hash(password, 10);
};

export const isPasswordMatch = (plain: string, hash: string) => {
  return bcrypt.compare(plain, hash);
};
