import bcrypt from "bcryptjs";

const hashedPassword = bcrypt.hashSync("0123456789", 10);

console.log(hashedPassword);
