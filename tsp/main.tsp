/**
 * Domain Model Specification
 *
 * Model Hierarchy:
 * +-- common/          Base types, scalars, enums
 * +-- domain/          Business entities and value objects
 */
import "./common/index.tsp";
import "./domain/index.tsp";

@service({
  title: "MyApp Domain Models",
})
namespace MyApp.Domain;
