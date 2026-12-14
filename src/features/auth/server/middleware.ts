import { createMiddleware } from "hono/factory";
import { auth } from "@/auth";

export const sessionMiddleware = createMiddleware<{
  Variables: {
    userId: string;
  };
}>(async (c, next) => {

  const session = await auth();

  if(!session?.user?.id){
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("userId", session.user.id);

  await next();

});