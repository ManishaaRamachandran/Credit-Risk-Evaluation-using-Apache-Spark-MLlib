-- Add DELETE policy for predictions table to allow users to delete their own predictions
CREATE POLICY "Users can delete their own predictions" 
ON public.predictions 
FOR DELETE 
USING (auth.uid() = user_id);