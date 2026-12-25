// Features kept in the code but switched off until there is a reason to run
// them. Set the variable to "1" in Vercel and redeploy to bring one back.

// Sign-in, saved history across devices, favourites (needs Supabase running).
export const ACCOUNTS_ENABLED = process.env.NEXT_PUBLIC_ACCOUNTS_ENABLED === "1";

// Weekly automatic post and the /admin/social dashboard.
export const SOCIAL_POSTING_ENABLED = process.env.SOCIAL_POSTING_ENABLED === "1";
