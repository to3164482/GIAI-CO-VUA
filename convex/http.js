import {
  httpRouter,
  httpActionGeneric,
  anyApi
} from "convex/server";

const http = httpRouter();

http.route({
  path: "/tournament",

  method: "POST",

  handler: httpActionGeneric(async (ctx, req) => {

    const key = process.env.BRIDGE_SECRET;

    if (
      !key ||
      key.length < 32 ||
      req.headers.get("authorization") !== "Bearer " + key
    ) {
      return new Response(null, {
        status: 403
      });
    }

    const result = await ctx.runMutation(
      anyApi.game.run,
      await req.json()
    );

    return Response.json(result);
  }),

});

export default http;