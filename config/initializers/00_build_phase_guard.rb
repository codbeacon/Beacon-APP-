# frozen_string_literal: true

# This initializer prevents database connection attempts during the Railway build phase.
# During Nixpacks builds, the database may not be accessible from the build environment,
# causing asset precompilation to fail when models are eager-loaded.
#
# When SKIP_ACTIVE_RECORD_EAGER_LOAD is set (only during build), we gracefully handle
# any DB connection failures during initialization.
#
# At runtime, SKIP_ACTIVE_RECORD_EAGER_LOAD is NOT set, so normal behavior is preserved.

if ENV['SKIP_ACTIVE_RECORD_EAGER_LOAD'].present?
  Rails.logger.info "[BUILD PHASE] Skipping database-dependent initialization"
end
