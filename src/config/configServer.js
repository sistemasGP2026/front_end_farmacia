export var gsUrlApi = "";
export var gsUrlApiS3 =
  "https://apiinterfazarchivos-prod.us-west-2.elasticbeanstalk.com";
var sAmbiente = "PRODUCCION";

switch (sAmbiente) {
  case "PRODUCCION":
    gsUrlApi = "https://back-end-farmacia-ten.vercel.app";
    break;
  default:
    gsUrlApi = "http://localhost:3019";
    break;
}
