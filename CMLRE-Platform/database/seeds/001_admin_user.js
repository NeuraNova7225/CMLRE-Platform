/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.seed = async function(knex) {
  const bcrypt = require('bcryptjs');
  
  // Deletes ALL existing entries
  await knex('users').del();
  
  // Hash password for admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  // Inserts seed entries
  await knex('users').insert([
    {
      id: 1,
      name: 'CMLRE Administrator',
      email: 'admin@cmlre.org',
      password: hashedPassword,
      role: 'admin',
      organization: 'Centre for Marine Living Resources and Ecology, Kochi',
      research_interests: JSON.stringify(['marine ecosystem management', 'sustainable fisheries', 'biodiversity conservation']),
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 2,
      name: 'Dr. Marine Scientist',
      email: 'scientist@cmlre.org',
      password: hashedPassword,
      role: 'scientist',
      organization: 'CMLRE, Kochi',
      research_interests: JSON.stringify(['taxonomy', 'molecular biology', 'ecosystem analysis']),
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 3,
      name: 'Public Researcher',
      email: 'public@cmlre.org',
      password: hashedPassword,
      role: 'public',
      organization: 'Research Institute',
      research_interests: JSON.stringify(['marine biology', 'conservation']),
      is_active: true,
      created_at: new Date(),
      updated_at: new Date()
    }
  ]);
};
