#!/usr/bin/env bash
# Run this after: npx supabase login
# Sets the two API secrets needed by edge functions.
# SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically by Supabase.

set -e

PROJECT_REF="mgtzqoloqtkgefkqoluf"

echo "Linking project..."
npx supabase link --project-ref "$PROJECT_REF"

echo "Setting CONGRESS_API_KEY..."
npx supabase secrets set CONGRESS_API_KEY="$CONGRESS_API_KEY" --project-ref "$PROJECT_REF"

echo "Setting ANTHROPIC_API_KEY..."
npx supabase secrets set ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" --project-ref "$PROJECT_REF"

echo "Done! Secrets set. Edge functions will pick them up on next invocation."
echo ""
echo "To set up cron schedules, go to:"
echo "  https://supabase.com/dashboard/project/$PROJECT_REF/functions"
echo "  -> congress-tracker  -> Schedule: 0 */6 * * *"
echo "  -> news-aggregator   -> Schedule: 0 */6 * * *"
