import {settings} from "@/features/beta/server"
import {success} from "@/lib/api"
export async function GET(){return success((await settings()).tours)}
