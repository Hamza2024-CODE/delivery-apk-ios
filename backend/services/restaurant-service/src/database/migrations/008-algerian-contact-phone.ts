import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Updates restaurant contactPhone CHECK constraint from Egyptian (+20) to Algerian (+213)
 * mobile numbers (05/06/07 + 8 digits). Any pre-existing non-Algerian contact phones are cleared
 * before applying the updated constraint.
 */
export class AlgerianContactPhone1700000000007 implements MigrationInterface {
  name = 'AlgerianContactPhone1700000000007';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "restaurants" DROP CONSTRAINT IF EXISTS "CHK_restaurants_contact_phone"`);
    await queryRunner.query(
      `UPDATE "restaurants" SET "contactPhone" = NULL WHERE "contactPhone" IS NOT NULL AND "contactPhone" !~ '^\\+213[567][0-9]{8}$'`,
    );
    await queryRunner.query(`
      ALTER TABLE "restaurants" ADD CONSTRAINT "CHK_restaurants_contact_phone"
        CHECK ("contactPhone" IS NULL OR "contactPhone" ~ '^\\+213[567][0-9]{8}$')`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "restaurants" DROP CONSTRAINT IF EXISTS "CHK_restaurants_contact_phone"`);
    await queryRunner.query(`
      ALTER TABLE "restaurants" ADD CONSTRAINT "CHK_restaurants_contact_phone"
        CHECK ("contactPhone" IS NULL OR "contactPhone" ~ '^\\+201[0125][0-9]{8}$') NOT VALID`);
  }
}
