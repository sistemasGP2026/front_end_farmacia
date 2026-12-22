export var gsUrlApi = "";
export var gsUrlApiS3 =
  "https://apiinterfazarchivos-prod.us-west-2.elasticbeanstalk.com";
var sAmbiente = "dev";

switch (sAmbiente) {
  case "PRODUCCION":
    gsUrlApi = "http://10.10.1.15:3019";
    break;
  default:
    // En Vercel la direccion llega en la variable REACT_APP_API_URL.
    gsUrlApi = (process.env.REACT_APP_API_URL || "http://localhost:3019").replace(/\/+$/, "");
    break;
}
