import { Component, PropTypes, MeshEntity, MaterialAsset } from "horizon/core";

class MaterialApplier extends Component<typeof MaterialApplier> {
  static propsDefinition = {
    material: { type: PropTypes.Asset },
  };

  override start() {
    const meshEntity = this.entity.as(MeshEntity);
    const materialAsset = this.props.material?.as(MaterialAsset);

    if (meshEntity && materialAsset) {
      meshEntity.setMaterial(materialAsset);
    }
  }
}

Component.register(MaterialApplier);