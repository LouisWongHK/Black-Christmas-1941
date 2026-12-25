import { describe, expect, it } from "vitest";
import { chooseCoverDestination, chooseThreatTarget } from "./tactical-ai.js";
const unit={id:"alpha",x:100,y:100,strength:8,suppression:0.9,weapon:{effectiveRange:300},targetPosition:null};
describe("tactical AI",()=>{
 it("seeks nearby cover when heavily suppressed and exposed",()=>{
  expect(chooseCoverDestination(unit,[{id:"wall",x:160,y:100,radius:20,cover:0.7}])).toEqual({x:160,y:100});
 });
 it("does not interrupt a squad already in cover or moving",()=>{
  expect(chooseCoverDestination(unit,[{id:"wall",x:100,y:100,radius:30,cover:0.7}])).toBeNull();
  expect(chooseCoverDestination({...unit,targetPosition:{x:200,y:100}},[{x:160,y:100,radius:20,cover:0.7}])).toBeNull();
 });
 it("does not seek cover below the suppression threshold",()=>{
  expect(chooseCoverDestination({...unit,suppression:0.4},[{x:160,y:100,radius:20,cover:0.7}])).toBeNull();
 });
 it("chooses the nearest visible enemy in effective range",()=>{
  const near={id:"near",x:150,y:100,strength:3},far={id:"far",x:250,y:100,strength:4};
  expect(chooseThreatTarget(unit,[far,near],[unit],()=>true)).toBe(near);
 });
 it("ignores defeated, out-of-range and blocked contacts",()=>{
  const enemies=[{id:"dead",x:120,y:100,strength:0},{id:"far",x:450,y:100,strength:4},{id:"blocked",x:140,y:100,strength:4}];
  expect(chooseThreatTarget(unit,enemies,[unit],(_from,target)=>target.id!=="blocked")).toBeNull();
 });
});
