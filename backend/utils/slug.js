export const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'property';

export const uniqueSlug = async (Model, title, excludeId = null) => {
  const base = slugify(title);
  let candidate = base;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const where = { slug: candidate };
    if (excludeId) where.id = { [Model.sequelize.Sequelize.Op.ne]: excludeId };
    const existing = await Model.findOne({ where, attributes: ['id'] });
    if (!existing) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
};
