FROM ruby:2.7.8-bullseye

# Install system dependencies
RUN apt-get update -qq && \
    apt-get install -y --no-install-recommends \
      build-essential \
      libpq-dev \
      curl \
      git \
      gnupg2 \
      shared-mime-info \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js 16.x and Yarn
RUN curl -fsSL https://deb.nodesource.com/setup_16.x | bash - && \
    apt-get install -y --no-install-recommends nodejs && \
    npm install -g yarn && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Ruby gems
COPY Gemfile Gemfile.lock ./
RUN bundle config set --local deployment true && \
    bundle config set --local without 'development test' && \
    bundle install --jobs 4 --retry 3

# Install JS packages
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production

# Copy application code
COPY . .

# ============================================================
# BUILD-PHASE ASSET COMPILATION
# We set SKIP_ACTIVE_RECORD_EAGER_LOAD so that active_model_cachers
# in Shop model does NOT try to connect to the database during
# eager_load. This is ONLY for the build phase.
# ============================================================
ENV RAILS_ENV=production \
    NODE_ENV=production \
    SKIP_ACTIVE_RECORD_EAGER_LOAD=true \
    SECRET_KEY_BASE=build-phase-dummy-key-not-used-at-runtime-abcdef1234567890 \
    SHOPIFY_API_KEY=905b9822f2a20aac6da537517148dea3

# Compile webpacker (JS/React bundles)
RUN bundle exec rails webpacker:compile

# Compile sprockets assets (CSS/images)
RUN bundle exec rails assets:precompile

# ============================================================
# UNSET build-only vars so runtime uses real ENV from Railway
# ============================================================
ENV SKIP_ACTIVE_RECORD_EAGER_LOAD="" \
    SECRET_KEY_BASE="" \
    SHOPIFY_API_KEY=""

EXPOSE 3000

# Default: run Puma web server (Railway overrides via service start command)
CMD ["bundle", "exec", "puma", "-C", "config/puma.rb"]
