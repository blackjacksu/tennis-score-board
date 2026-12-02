import { zipCenter } from "@/lib/zipCenter";

export async function GET(_request: Request, {params}: {params:Promise<{zip:string}>}) {
  const {zip} = await params;
  return Response.json({center:zipCenter(zip)}, {headers:{"Cache-Control":"public, max-age=86400"}});
}
