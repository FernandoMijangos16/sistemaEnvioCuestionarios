import { GroupMemberRepository } from '../../domain/port/groupMemberRepository';
import { EgresadoRepository } from '../../../egresado/domain/port/egresadoRepository';

export class AddMembersToGroup {
  constructor(private memberRepo: GroupMemberRepository, private egresadoRepo: EgresadoRepository) {}
  async execute(id_grupo: number, ids_egresado: number[]): Promise<void> {
    const egresados = await Promise.all(ids_egresado.map(id => this.egresadoRepo.findById(id)));
    const invalidos = ids_egresado.filter((_, i) => !egresados[i]?.is_active);
    if (invalidos.length) {
      throw new Error(`No se agregó a nadie: ${invalidos.length} egresado(s) no existen o no están activos (ids: ${invalidos.slice(0, 10).join(', ')}${invalidos.length > 10 ? '…' : ''})`);
    }
    await this.memberRepo.addMembers(id_grupo, ids_egresado);
  }
}
