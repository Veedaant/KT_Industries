import { NodeIO } from "@gltf-transform/core";
import { KHRDracoMeshCompression } from "@gltf-transform/extensions";
import draco from "draco3dgltf";
const io = new NodeIO()
  .registerExtensions([KHRDracoMeshCompression])
  .registerDependencies({
    "draco3d.encoder": await draco.createEncoderModule(),
  });
const file = "public/models/reactor.glb";
const doc = await io.read(file);
doc.createExtension(KHRDracoMeshCompression).setRequired(true);
await io.write(file, doc);
