-- Localize product fields: convert text/array columns to JSON {en, ar} shape.
-- Existing text values become {"en": <value>, "ar": ""}.
-- Existing string-array JSON values become [{"en": <v>, "ar": ""}, ...].
-- Existing colors entries become { label: {en, ar}, imageUrl }.

-- ────────────────────────────────────────────────────────────────────────────
-- CatalogModel.name : String -> Json (NOT NULL)
-- ────────────────────────────────────────────────────────────────────────────
ALTER TABLE "CatalogModel"
  ALTER COLUMN "name" TYPE JSONB
  USING jsonb_build_object('en', COALESCE("name", ''), 'ar', '');

-- CatalogModel.description : String? -> Json?
ALTER TABLE "CatalogModel"
  ALTER COLUMN "description" TYPE JSONB
  USING CASE
    WHEN "description" IS NULL THEN NULL
    ELSE jsonb_build_object('en', "description", 'ar', '')
  END;

-- CatalogModel.longDescription : String? -> Json?
ALTER TABLE "CatalogModel"
  ALTER COLUMN "longDescription" TYPE JSONB
  USING CASE
    WHEN "longDescription" IS NULL THEN NULL
    ELSE jsonb_build_object('en', "longDescription", 'ar', '')
  END;

-- CatalogModel.tags : Json (string[]) -> Json ({en,ar}[])
UPDATE "CatalogModel"
SET "tags" = (
  SELECT jsonb_agg(jsonb_build_object('en', elem, 'ar', ''))
  FROM jsonb_array_elements_text("tags"::jsonb) AS elem
)
WHERE "tags" IS NOT NULL
  AND jsonb_typeof("tags"::jsonb) = 'array'
  AND jsonb_array_length("tags"::jsonb) > 0
  AND (
    jsonb_typeof(("tags"::jsonb)->0) = 'string'
  );

-- CatalogModel.features : Json (string[]) -> Json ({en,ar}[])
UPDATE "CatalogModel"
SET "features" = (
  SELECT jsonb_agg(jsonb_build_object('en', elem, 'ar', ''))
  FROM jsonb_array_elements_text("features"::jsonb) AS elem
)
WHERE "features" IS NOT NULL
  AND jsonb_typeof("features"::jsonb) = 'array'
  AND jsonb_array_length("features"::jsonb) > 0
  AND (
    jsonb_typeof(("features"::jsonb)->0) = 'string'
  );

-- CatalogModel.sizes : Json (string[]) -> Json ({en,ar}[])
UPDATE "CatalogModel"
SET "sizes" = (
  SELECT jsonb_agg(jsonb_build_object('en', elem, 'ar', ''))
  FROM jsonb_array_elements_text("sizes"::jsonb) AS elem
)
WHERE "sizes" IS NOT NULL
  AND jsonb_typeof("sizes"::jsonb) = 'array'
  AND jsonb_array_length("sizes"::jsonb) > 0
  AND (
    jsonb_typeof(("sizes"::jsonb)->0) = 'string'
  );

-- CatalogModel.colors : [{label: string, imageUrl?: string}] -> [{label: {en,ar}, imageUrl?}]
UPDATE "CatalogModel"
SET "colors" = (
  SELECT jsonb_agg(
    CASE
      WHEN jsonb_typeof(item->'label') = 'string'
        THEN jsonb_build_object(
          'label', jsonb_build_object('en', item->>'label', 'ar', ''),
          'imageUrl', item->'imageUrl'
        )
      ELSE item
    END
  )
  FROM jsonb_array_elements("colors"::jsonb) AS item
)
WHERE "colors" IS NOT NULL
  AND jsonb_typeof("colors"::jsonb) = 'array'
  AND jsonb_array_length("colors"::jsonb) > 0;

-- ────────────────────────────────────────────────────────────────────────────
-- OrderItem.productName : String -> Json (NOT NULL)
-- ────────────────────────────────────────────────────────────────────────────
ALTER TABLE "OrderItem"
  ALTER COLUMN "productName" TYPE JSONB
  USING jsonb_build_object('en', COALESCE("productName", ''), 'ar', '');

-- OrderItem.variantLabel : String? -> Json?
ALTER TABLE "OrderItem"
  ALTER COLUMN "variantLabel" TYPE JSONB
  USING CASE
    WHEN "variantLabel" IS NULL THEN NULL
    ELSE jsonb_build_object('en', "variantLabel", 'ar', '')
  END;
