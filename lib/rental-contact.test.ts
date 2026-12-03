import {beforeEach,afterEach,expect,it,vi} from "vitest";
const mocks=vi.hoisted(()=>({connect:vi.fn(),find:vi.fn(),lean:vi.fn(),vendorExists:vi.fn()}));
vi.mock("@/lib/db",()=>({connectMongoose:mocks.connect}));
vi.mock("@/models/Vehicle",()=>({VehicleModel:{findOne:mocks.find}}));
vi.mock("@/models/VendorProfile",()=>({VendorProfileModel:{exists:mocks.vendorExists}}));
import {GET} from "@/app/api/cars/[id]/rent/route";
import {adminWhatsAppNumber} from "./whatsapp";

const id="123456789012345678901234";
const vendorId="123456789012345678901235";
const rentalCar={year:2021,make:"Toyota",model:"Camry",slug:"toyota-camry",vendorId,rental:{enabled:true,pricePerDay:100000}};
function request(carId=id){return GET(new Request("https://carxsailor.com/api/cars/"+carId+"/rent"),{params:Promise.resolve({id:carId})})}
beforeEach(()=>{
  vi.clearAllMocks();
  vi.stubEnv("NEXT_PUBLIC_APP_URL","https://carxsailor.com/");
  mocks.find.mockReturnValue({lean:mocks.lean});
  mocks.lean.mockResolvedValue(rentalCar);
  // No phone is selected or necessary.
  mocks.vendorExists.mockResolvedValue({_id:vendorId});
});
afterEach(()=>vi.unstubAllEnvs());
it("redirects an eligible rental to CarXSailor and preserves the rental fee and car link",async()=>{
  const response=await request();
  expect(response.status).toBe(307);
  const url=new URL(response.headers.get("location")!);
  expect(url.origin+url.pathname).toBe("https://wa.me/"+adminWhatsAppNumber());
  const message=url.searchParams.get("text");
  expect(message).toContain("Hello CarXSailor");
  expect(message).toContain("2021 Toyota Camry");
  expect(message).toMatch(/105,000\/day/);
  expect(message).toContain("https://carxsailor.com/cars/toyota-camry");
  expect(mocks.find).toHaveBeenCalledWith({_id:id,status:"ACTIVE","rental.enabled":true,"rental.pricePerDay":{$gt:0}});
  expect(mocks.vendorExists).toHaveBeenCalledWith({_id:vendorId,status:"APPROVED"});
});
it("rejects an invalid listing ID before querying the database",async()=>{
  const response=await request("invalid");
  expect(response.status).toBe(404);
  expect(mocks.connect).not.toHaveBeenCalled();
  expect(mocks.find).not.toHaveBeenCalled();
});
it("rejects missing or unavailable rentals without redirecting",async()=>{
  mocks.lean.mockResolvedValue(null);
  const response=await request();
  expect(response.status).toBe(404);
  expect(response.headers.get("location")).toBeNull();
  expect(mocks.vendorExists).not.toHaveBeenCalled();
});
it("keeps the approved-vendor requirement",async()=>{
  mocks.vendorExists.mockResolvedValue(null);
  const response=await request();
  expect(response.status).toBe(409);
  expect(response.headers.get("location")).toBeNull();
});
