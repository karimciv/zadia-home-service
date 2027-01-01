import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const prive = createRouteMatcher(["/espace-client(.*)", "/espace-pro(.*)", "/admin(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (prive(req)) await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
